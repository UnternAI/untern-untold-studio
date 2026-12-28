#!/bin/sh
exec "$(dirname "$0")/one-at-a-time.sh" check.mjs "$@"
