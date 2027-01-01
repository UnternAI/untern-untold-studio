#!/bin/sh
# hook.sh <tool|stop>: what a harness calls, in every session of everybody who has the plugin.
# So it is quick and silent, and it never fails. Node starts only when one of our agents is asking, or when this very
# session has asked a gate of ours. Without Node, with an old one, or with an error in ours, the harness goes on.
i=$(cat)
if [ "$1" = stop ]; then
  id=${i#*\"session_id\":}
  id=${id#*\"}
  # The note that tools/gate.mjs left. In its sandbox Claude Code gives commands a temp folder that hooks do not see.
  for note in "${TMPDIR:-/tmp}/untold-studio-${id%%\"*}" /tmp/claude-*/"untold-studio-${id%%\"*}"; do
    [ -f "$note" ] && [ -O "$note" ] && break
    note=
  done
  [ "$note" ] || exit 0
else
  case $i in *untern-untold-studio* | *untold_* | *studio/roles/*) ;; *) exit 0 ;; esac
fi
{ printf %s "$i" | node "$(dirname "$0")/hook.mjs" "$note"; } 2>/dev/null
exit 0
