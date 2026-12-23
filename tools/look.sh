#!/bin/sh
# One browser at a time on a shared machine. Set LOOK_LOCK to share a lock with other projects.
here=$(cd "$(dirname "$0")" && pwd)
lock=${LOOK_LOCK:-$( [ -f "$here/../.look-lock" ] && cat "$here/../.look-lock" || echo "${TMPDIR:-/tmp}/look.lock" )}
if command -v lockf >/dev/null; then exec lockf -k -t 540 "$lock" node "$here/shoot.mjs" "$@"; fi
if command -v flock >/dev/null; then exec flock -w 540 "$lock" node "$here/shoot.mjs" "$@"; fi
exec node "$here/shoot.mjs" "$@"
