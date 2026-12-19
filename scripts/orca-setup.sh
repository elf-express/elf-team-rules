#!/usr/bin/env bash
# Orca worktree setup (orca.yaml scripts.setup). Runs in a new worktree, on a
# teammate's machine or inside a per-workspace environment.
#
# This repo has no build step, so setup does four things only:
#   1. fail when a tool that validate.sh or the script tests need is missing;
#   2. write a throwaway skillshare config for THIS worktree (targets: {}), so
#      validate.sh checks this tree instead of the machine's skillshare source
#      (AGENTS.md, "Validation" caveats and "Gotchas").
#   3. fail when Orca's automatic workspace cleanup is on for this repo
#      (scripts/orca-cleanup-check.cjs; elf-team-rule rule 19);
#   4. build this worktree's CodeGraph index when the codegraph CLI is there
#      (tools/elf-codegraph rule 6); a failure there is only a warning.
# It never runs `skillshare sync` and never touches a target. The skillshare config
# lives in the worktree's own git dir; the only thing written into the working tree
# is .codegraph/, which git ignores.
#
# Must stay bash 3.2 compatible (macOS /bin/bash).
set -euo pipefail

worktree="${ORCA_WORKTREE_PATH:-$PWD}"
cd "$worktree"

missing=0
need() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "orca-setup: missing required tool: $1 ($2)" >&2
    missing=1
  fi
}
need git "version control"
need node "scripts/*.cjs and their tests"
need skillshare "validate.sh sync/audit checks; install the team's version"
if ! command -v python3 >/dev/null 2>&1 && ! command -v python >/dev/null 2>&1; then
  echo "orca-setup: missing required tool: python3 (validate.sh)" >&2
  missing=1
fi
[ "$missing" -eq 0 ] || exit 1

# validate.sh and release-cleanup.sh need bash 4+. macOS ships 3.2 as /bin/bash.
bash4=""
for candidate in bash /opt/homebrew/bin/bash /usr/local/bin/bash; do
  if command -v "$candidate" >/dev/null 2>&1 &&
    "$candidate" -c '[ "${BASH_VERSINFO[0]}" -ge 4 ]' 2>/dev/null; then
    bash4="$candidate"
    break
  fi
done

git_dir="$(git rev-parse --absolute-git-dir)"
cfg_home="$git_dir/orca-skillshare"
mkdir -p "$cfg_home/skillshare"

# Windows skillshare rejects /c/... paths; Git Bash's `pwd -W` gives C:/...
source_path="$(pwd -W 2>/dev/null || pwd)"
printf 'sources:\n  skills: %s\nmode: merge\ntargets: {}\n' "$source_path" \
  >"$cfg_home/skillshare/config.yaml"

echo "orca-setup: skillshare config for this worktree: $cfg_home/skillshare/config.yaml"
if [ -n "$bash4" ]; then
  echo "orca-setup: validate with: XDG_CONFIG_HOME=\"$cfg_home\" $bash4 scripts/validate.sh"
else
  echo "orca-setup: warning: no bash 4+ found; validate.sh cannot run here (macOS: brew install bash)" >&2
fi
# Orca's automatic cleanup must be off for this repo (elf-team-rule rule 19): its rules
# delete worktrees and local branches before release. Exit 1 stops here; 3 means the
# check could not run (no orca CLI, e.g. a per-workspace VM), which is only a warning.
set +e
node "$worktree/scripts/orca-cleanup-check.cjs" "$worktree"
cleanup_status=$?
set -e
if [ "$cleanup_status" -eq 1 ]; then
  echo "orca-setup: turn Orca's workspace cleanup off for this project, then run setup again" >&2
  exit 1
elif [ "$cleanup_status" -ne 0 ]; then
  echo "orca-setup: warning: Orca cleanup not checked; confirm it is off for this project (rule 19)" >&2
fi

# CodeGraph index for this worktree (tools/elf-codegraph rule 6). --local-only keeps
# .codegraph/ out of git. Never fails setup: the index only speeds up reading code.
if command -v codegraph >/dev/null 2>&1; then
  codegraph init -y --local-only "$worktree" >/dev/null || echo "orca-setup: warning: codegraph init failed; run codegraph init -y --local-only by hand" >&2
fi

for tracked in _superpowers _openspec _vuejs-ai-skills; do
  [ -d "$tracked" ] || echo "orca-setup: note: $tracked/ is not checked out in this worktree (gitignored; only needed when changing tracked content, see AGENTS.md)"
done
