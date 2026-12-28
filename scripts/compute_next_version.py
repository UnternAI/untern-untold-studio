#!/usr/bin/env python3
"""Deterministic SemVer resolver and CHANGELOG.md generator for GitHub Actions releases."""

from __future__ import annotations

import argparse
import logging
import re
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

logger = logging.getLogger(__name__)

BumpMode = Literal["auto", "patch", "minor", "major"]

_SEMVER_RE = re.compile(r"^v?(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$")
_CONVENTIONAL_RE = re.compile(
    r"^(?P<type>[a-zA-Z]+)(?:\((?P<scope>[^)\r\n]+)\))?(?P<bang>!)?:\s*(?P<desc>.+)$"
)
_BREAKING_HEADER_RE = re.compile(r"^[a-zA-Z]+(?:\([^)\r\n]+\))?!:")
_BREAKING_FOOTER_RE = re.compile(r"^BREAKING[ -]CHANGE:\s*\S+", re.MULTILINE)
_FEAT_HEADER_RE = re.compile(r"^feat(?:\([^)\r\n]+\))?:")
_RELEASE_CHORE_RE = re.compile(r"^chore\(release\):\s*v?\d+\.\d+\.\d+", re.IGNORECASE)
_PR_REF_RE = re.compile(r"\(#(\d+)\)")


def default_changelog_header(repo_name: str = "untern-untold-studio") -> str:
    return (
        "# Changelog\n\n"
        f"All notable changes to `{repo_name}` are documented in this file.\n"
        "Versions follow [Semantic Versioning](https://semver.org/) and are cut automatically "
        "by `.github/workflows/release.yml`.\n"
    )


@dataclass(frozen=True, order=True)
class SemVer:
    """Strict ``MAJOR.MINOR.PATCH`` semantic version."""

    major: int
    minor: int
    patch: int

    @classmethod
    def parse(cls, raw: str) -> SemVer | None:
        match = _SEMVER_RE.match(raw.strip())
        if match is None:
            return None
        return cls(
            major=int(match.group(1)),
            minor=int(match.group(2)),
            patch=int(match.group(3)),
        )

    def bump(self, kind: Literal["patch", "minor", "major"]) -> SemVer:
        if kind == "major":
            return SemVer(self.major + 1, 0, 0)
        if kind == "minor":
            return SemVer(self.major, self.minor + 1, 0)
        return SemVer(self.major, self.minor, self.patch + 1)

    def __str__(self) -> str:
        return f"{self.major}.{self.minor}.{self.patch}"


@dataclass(frozen=True)
class CommitRecord:
    """Parsed git commit metadata used for SemVer calculation and changelog rendering."""

    sha: str
    short_sha: str
    subject: str
    body: str = ""

    @property
    def full_message(self) -> str:
        return f"{self.subject}\n{self.body}".strip() if self.body else self.subject.strip()


@dataclass(frozen=True)
class ReleasePlan:
    """Computed release version, Git tag, and changelog boundary."""

    version: str
    tag: str
    already_tagged: bool
    previous_tag: str
    reason: str


def is_release_chore(subject: str) -> bool:
    return bool(_RELEASE_CHORE_RE.match(subject.strip()))


def parse_tag_lines(lines: list[str]) -> list[SemVer]:
    parsed = {ver for line in lines if (ver := SemVer.parse(line)) is not None}
    return sorted(parsed)


def detect_commit_bump(
    commits: list[str],
    *,
    current_major: int,
) -> Literal["patch", "minor", "major"]:
    """Determine bump level from Conventional Commits since the previous release tag.

    Follows Untern org rule §4: while on ``0.x``, breaking changes bump ``minor``;
    from ``1.0.0`` onward, breaking changes bump ``major``.
    """
    has_feat = False
    for raw in commits:
        cleaned = raw.strip()
        if not cleaned:
            continue
        first_line = cleaned.splitlines()[0].strip()
        if is_release_chore(first_line):
            continue
        if _BREAKING_HEADER_RE.match(first_line) or _BREAKING_FOOTER_RE.search(cleaned):
            return "minor" if current_major == 0 else "major"
        if _FEAT_HEADER_RE.match(first_line):
            has_feat = True
    return "minor" if has_feat else "patch"


def resolve_next_version(
    *,
    base_version: str,
    head_tags: list[str],
    all_tags: list[str],
    commits: list[str],
    bump: BumpMode = "auto",
) -> ReleasePlan:
    """Compute the next release version and tag deterministically."""
    floor_ver = SemVer.parse(base_version)
    if floor_ver is None:
        msg = f"Invalid base version: {base_version!r}"
        raise ValueError(msg)

    parsed_all = parse_tag_lines(all_tags)
    parsed_head = parse_tag_lines(head_tags)

    if parsed_head:
        current = parsed_head[-1]
        lower_tags = [v for v in parsed_all if v < current]
        prev = f"v{lower_tags[-1]}" if lower_tags else ""
        return ReleasePlan(
            version=str(current),
            tag=f"v{current}",
            already_tagged=True,
            previous_tag=prev,
            reason="head_already_tagged",
        )

    if not parsed_all:
        initial = floor_ver if bump == "auto" else floor_ver.bump(bump)
        reason = "initial" if bump == "auto" else f"initial_{bump}"
        return ReleasePlan(
            version=str(initial),
            tag=f"v{initial}",
            already_tagged=False,
            previous_tag="",
            reason=reason,
        )

    latest = parsed_all[-1]
    effective_bump: Literal["patch", "minor", "major"] = (
        detect_commit_bump(commits, current_major=latest.major) if bump == "auto" else bump
    )
    candidate = max(latest.bump(effective_bump), floor_ver)
    if candidate in parsed_all:
        candidate = parsed_all[-1].bump("patch")

    return ReleasePlan(
        version=str(candidate),
        tag=f"v{candidate}",
        already_tagged=False,
        previous_tag=f"v{latest}",
        reason=effective_bump,
    )


def _format_commit_bullet(record: CommitRecord, repo_url: str) -> tuple[str, str] | None:
    subj = record.subject.strip()
    if not subj or is_release_chore(subj):
        return None

    is_breaking = bool(
        _BREAKING_HEADER_RE.match(subj) or _BREAKING_FOOTER_RE.search(record.full_message)
    )
    match = _CONVENTIONAL_RE.match(subj)
    if match is not None:
        ctype = match.group("type").lower()
        scope = (match.group("scope") or "").strip()
        desc = match.group("desc").strip()
    else:
        ctype = "other"
        scope = ""
        desc = subj

    linked_desc = _PR_REF_RE.sub(rf"([#\1]({repo_url}/pull/\1))", desc)
    prefix = f"**{scope}:** " if scope else ""
    commit_link = (
        f" ([{record.short_sha}]({repo_url}/commit/{record.sha}))"
        if record.sha and record.short_sha
        else ""
    )
    bullet = f"* {prefix}{linked_desc}{commit_link}"

    if is_breaking:
        return ("Breaking Changes", bullet)
    if ctype == "feat":
        return ("Features", bullet)
    if ctype == "fix":
        return ("Bug Fixes", bullet)
    if ctype in ("perf", "refactor"):
        return ("Performance & Refactoring", bullet)
    return ("Documentation & Maintenance", bullet)


def render_changelog_section(
    *,
    version: str,
    previous_tag: str,
    records: list[CommitRecord],
    repo_slug: str = "UnternAI/untern-linear",
    release_date: str | None = None,
) -> str:
    date_str = release_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    repo_url = f"https://github.com/{repo_slug.strip('/')}"
    tag = f"v{version}"
    title_url = (
        f"{repo_url}/compare/{previous_tag}...{tag}"
        if previous_tag
        else f"{repo_url}/releases/tag/{tag}"
    )

    section_order = (
        "Breaking Changes",
        "Features",
        "Bug Fixes",
        "Performance & Refactoring",
        "Documentation & Maintenance",
    )
    grouped: dict[str, list[str]] = {name: [] for name in section_order}
    for rec in records:
        classified = _format_commit_bullet(rec, repo_url)
        if classified is not None:
            sec, line = classified
            grouped[sec].append(line)

    lines = [f"## [{version}]({title_url}) ({date_str})"]
    has_any = False
    for sec_name in section_order:
        items = grouped[sec_name]
        if not items:
            continue
        has_any = True
        lines.append("")
        lines.append(f"### {sec_name}")
        lines.append("")
        lines.extend(items)

    if not has_any:
        lines.extend(["", "### Documentation & Maintenance", "", f"* Release `{tag}`."])

    return "\n".join(lines).rstrip() + "\n"


def update_changelog_file(
    changelog_path: Path,
    section_markdown: str,
    *,
    version: str,
    repo_name: str = "untern-untold-studio",
) -> bool:
    existing = (
        changelog_path.read_text(encoding="utf-8")
        if changelog_path.is_file()
        else default_changelog_header(repo_name)
    )
    version_heading_re = re.compile(rf"^## \[{re.escape(version)}\]", re.MULTILINE)
    if version_heading_re.search(existing):
        return False

    first_release_match = re.search(r"^## \[", existing, flags=re.MULTILINE)
    clean_section = section_markdown.strip()
    if first_release_match is not None:
        idx = first_release_match.start()
        prefix = existing[:idx].rstrip()
        rest = existing[idx:].lstrip()
        updated = f"{prefix}\n\n{clean_section}\n\n{rest}"
    else:
        updated = f"{existing.rstrip()}\n\n{clean_section}\n"

    changelog_path.write_text(updated, encoding="utf-8")
    return True


def _read_lines(path: Path | None) -> list[str]:
    if path is None or not path.is_file():
        return []
    return path.read_text(encoding="utf-8").splitlines()


def _read_nul_commits(path: Path | None) -> list[str]:
    if path is None or not path.is_file():
        return []
    raw = path.read_text(encoding="utf-8")
    return [chunk.strip() for chunk in raw.split("\x00") if chunk.strip()]


def _read_log_records(path: Path | None) -> list[CommitRecord]:
    if path is None or not path.is_file():
        return []
    raw = path.read_text(encoding="utf-8")
    records: list[CommitRecord] = []
    for entry in raw.split("\x00"):
        if not entry.strip():
            continue
        parts = entry.split("\x1f", 3)
        if len(parts) == 4:
            sha, short_sha, subj, body = parts
            records.append(
                CommitRecord(
                    sha=sha.strip(),
                    short_sha=short_sha.strip(),
                    subject=subj.strip(),
                    body=body.strip(),
                )
            )
        else:
            first, *rest = entry.strip().splitlines()
            records.append(
                CommitRecord(
                    sha="",
                    short_sha="",
                    subject=first.strip(),
                    body="\n".join(rest).strip(),
                )
            )
    return records


def main(argv: list[str] | None = None) -> int:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--latest-from-file",
        type=Path,
        default=None,
        help="Write the highest vX.Y.Z tag from the given file to stdout and exit.",
    )
    parser.add_argument("--base-version", "--pyproject-version", dest="base_version", default="0.1.0")
    parser.add_argument("--version-file", type=Path, default=None, help="Read/write plain VERSION file.")
    parser.add_argument("--all-tags-file", type=Path, default=None)
    parser.add_argument("--head-tags-file", type=Path, default=None)
    parser.add_argument("--commits-file", type=Path, default=None)
    parser.add_argument("--log-records-file", type=Path, default=None)
    parser.add_argument("--repo-slug", type=str, default="UnternAI/untern-linear")
    parser.add_argument("--release-date", type=str, default=None)
    parser.add_argument("--changelog-file", type=Path, default=None)
    parser.add_argument("--release-notes-file", type=Path, default=None)
    parser.add_argument("--bump", choices=("auto", "patch", "minor", "major"), default="auto")
    parser.add_argument("--github-output", type=Path, default=None)
    parser.add_argument("--summary-file", type=Path, default=None)
    args = parser.parse_args(argv)

    if args.latest_from_file is not None:
        tags = parse_tag_lines(_read_lines(args.latest_from_file))
        if tags:
            sys.stdout.write(f"v{tags[-1]}\n")
        return 0

    base_ver = args.base_version
    if args.version_file is not None and args.version_file.is_file():
        base_ver = args.version_file.read_text(encoding="utf-8").strip() or base_ver

    records = _read_log_records(args.log_records_file)
    commit_texts = (
        [rec.full_message for rec in records] if records else _read_nul_commits(args.commits_file)
    )

    plan = resolve_next_version(
        base_version=base_ver,
        head_tags=_read_lines(args.head_tags_file),
        all_tags=_read_lines(args.all_tags_file),
        commits=commit_texts,
        bump=args.bump,
    )

    repo_name = args.repo_slug.split("/")[-1] if "/" in args.repo_slug else args.repo_slug
    section_md = render_changelog_section(
        version=plan.version,
        previous_tag=plan.previous_tag,
        records=records,
        repo_slug=args.repo_slug,
        release_date=args.release_date,
    )
    if args.release_notes_file is not None:
        args.release_notes_file.write_text(section_md, encoding="utf-8")

    changelog_updated = False
    if args.changelog_file is not None and not plan.already_tagged:
        changelog_updated = update_changelog_file(
            args.changelog_file,
            section_md,
            version=plan.version,
            repo_name=repo_name,
        )

    if args.version_file is not None and not plan.already_tagged:
        args.version_file.write_text(f"{plan.version}\n", encoding="utf-8")

    logger.info(
        "Resolved release %s (already_tagged=%s, previous_tag=%s, reason=%s, changelog_updated=%s)",
        plan.tag,
        plan.already_tagged,
        plan.previous_tag or "none",
        plan.reason,
        changelog_updated,
    )

    if args.github_output is not None:
        output_lines = (
            f"version={plan.version}\n"
            f"tag={plan.tag}\n"
            f"already_tagged={'true' if plan.already_tagged else 'false'}\n"
            f"previous_tag={plan.previous_tag}\n"
            f"reason={plan.reason}\n"
            f"changelog_updated={'true' if changelog_updated else 'false'}\n"
        )
        with args.github_output.open("a", encoding="utf-8") as fh:
            fh.write(output_lines)

    if args.summary_file is not None:
        prev_label = f"`{plan.previous_tag}` → " if plan.previous_tag else ""
        summary_line = (
            f"### Release `{plan.tag}`\n"
            f"- **Transition:** {prev_label}`{plan.tag}` (`{plan.reason}`)\n"
            f"- **Existing HEAD tag reused:** `{plan.already_tagged}`\n"
            f"- **CHANGELOG.md updated:** `{changelog_updated}`\n"
        )
        with args.summary_file.open("a", encoding="utf-8") as fh:
            fh.write(summary_line)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
