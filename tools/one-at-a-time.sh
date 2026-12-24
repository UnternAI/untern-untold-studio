#!/bin/sh
# Runs one browser tool at a time on a shared machine: one-at-a-time.sh <tool.mjs> [arguments]
# Set UNTERN_STUDIO_LOCK, or write a path into .look-lock, to share the lock with other projects.
here=$(cd "$(dirname "$0")" && pwd); tool=$1; shift
lock=${UNTERN_STUDIO_LOCK:-$( [ -f "$here/../.look-lock" ] && cat "$here/../.look-lock" || echo "${TMPDIR:-/tmp}/untold-studio.lock" )}
limit=${UNTERN_STUDIO_WAIT:-540}
if command -v lockf >/dev/null; then exec lockf -k -t "$limit" "$lock" node "$here/$tool" "$@"; fi
if command -v flock >/dev/null; then exec flock -w "$limit" "$lock" node "$here/$tool" "$@"; fi
exec node "$here/$tool" "$@"
