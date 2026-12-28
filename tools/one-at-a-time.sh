#!/bin/sh
# Runs one browser tool at a time on a shared machine: one-at-a-time.sh <tool.mjs> [arguments]
# UNTERN_STUDIO_LOCK, or a path in .look-lock: share the lock with other projects.
# UNTERN_STUDIO_WAIT: how many seconds to wait for a turn (540). Raise it when many jobs share the machine.
here=$(cd "$(dirname "$0")" && pwd)
tool=$1
shift
case "${1:---help}" in -h | --help) exec node "$here/$tool" ;; esac # usage needs no turn
lock=${UNTERN_STUDIO_LOCK:-$( [ -f "$here/../.look-lock" ] && cat "$here/../.look-lock" || echo "${TMPDIR:-/tmp}/untold-studio.lock" )}
limit=${UNTERN_STUDIO_WAIT:-540}
if command -v lockf >/dev/null; then exec lockf -k -t "$limit" "$lock" node "$here/$tool" "$@"; fi
if command -v flock >/dev/null; then exec flock -w "$limit" "$lock" node "$here/$tool" "$@"; fi
exec node "$here/$tool" "$@"
