#!/usr/bin/env bash
# orca.yaml runs the orca-vm lifecycle scripts through this file. It runs the
# elf-team-tools install clone's copy when the clone stands on exactly one tag,
# a complete vX.Y.Z of at least $tools_min, and has the script; otherwise the
# frozen copy in scripts/orca-vm/ (the same test as elf-team-rule section 3).
# Every copy reads the same per-user state file, so an environment made with
# one copy can be suspended, resumed and destroyed with the other.
# stdin, stdout, stderr and the exit code pass through.
set -euo pipefail
tools_min=0.5.0 # TO FILL IN: the elf-team-tools release that switches orca-vm
case "${1:-}" in
  vercel-create.sh | vercel-suspend.sh | vercel-resume.sh | vercel-destroy.sh | ssh-create.sh) ;;
  *) echo "orca-vm-run: unknown script: ${1:-}" >&2; exit 2 ;;
esac
clone="$HOME/.local/share/elf-team-tools"
script="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/orca-vm/$1"
if [ -e "$clone/.git" ] && [ -f "$clone/scripts/orca-vm/$1" ] &&
  (unset GIT_DIR GIT_WORK_TREE; git -C "$clone" tag --points-at HEAD 2>/dev/null) |
  awk -F'[v.]' -v min="$tools_min" 'NR==1&&/^v[0-9]+\.[0-9]+\.[0-9]+$/{split(min,m,".");ok=$2+0>m[1]||($2+0==m[1]&&($3+0>m[2]||($3+0==m[2]&&$4+0>=m[3])))}END{exit !(NR==1&&ok)}'; then
  script="$clone/scripts/orca-vm/$1"
fi
[ -f "$script" ] || { echo "orca-vm-run: no $1: update $clone to elf-team-tools v$tools_min or newer" >&2; exit 1; }
shift
exec bash "$script" "$@"
