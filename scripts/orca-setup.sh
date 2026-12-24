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
#      (orca-cleanup-check.cjs; elf-team-rule rule 19). The check is maintained in
#      elf-team-tools: setup runs the copy in its install clone
#      ~/.local/share/elf-team-tools when that is v0.4.0 or newer and has it, else it
#      warns that cleanup was not checked and how to fix that. Setup never needs elf-team-tools;
#   4. install CodeGraph at the stack/elf-stack version when it is missing and npm
#      is there, then build this worktree's index (tools/elf-codegraph rules 6, 8);
#      a failure there is only a warning.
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

# validate.sh needs bash 4+. macOS ships 3.2 as /bin/bash.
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
# The check lives in elf-team-tools (AGENTS.md "Tools moved to elf-team-tools"); this
# public repo must not depend on it. The install clone's copy is used only when the clone
# stands exactly on one tag, a complete vX.Y.Z of v0.4.0 or newer (compared as numbers:
# v0.10.0 > v0.4.0), and has the file. Anything else (no clone, older, a commit after a
# tag, a suffix such as -rc.1, more than one tag on HEAD, file missing) runs no check and
# warns: the frozen copy that used to be the fallback here was removed after v1.54.2.
# The same choice as the git-guard check in elf-team-rule section 3.
tools_clone="$HOME/.local/share/elf-team-tools"
tools_clone_ok() { # $1 = file inside the clone
  [ -e "$tools_clone/.git" ] && [ -f "$tools_clone/$1" ] &&
    (unset GIT_DIR GIT_WORK_TREE; git -C "$tools_clone" tag --points-at HEAD 2>/dev/null) |
    awk -F'[v.]' 'NR==1&&/^v[0-9]+\.[0-9]+\.[0-9]+$/{ok=$2+0>0||$3+0>=4}END{exit !(NR==1&&ok)}'
}
cleanup_check=""
if tools_clone_ok scripts/orca-cleanup-check.cjs; then
  cleanup_check="$tools_clone/scripts/orca-cleanup-check.cjs"
fi
cleanup_status=3
if [ -n "$cleanup_check" ]; then
  echo "orca-setup: cleanup check: $cleanup_check"
  set +e
  node "$cleanup_check" "$worktree"
  cleanup_status=$?
  set -e
else
  echo "orca-setup: no orca-cleanup-check.cjs: ~/.local/share/elf-team-tools is not an elf-team-tools v0.4.0+ install clone with that file" >&2
  echo "orca-setup: install or update elf-team-tools as its README says, then run setup again; if that is not possible, stop and tell Eddie" >&2
fi
if [ "$cleanup_status" -eq 1 ]; then
  echo "orca-setup: turn Orca's workspace cleanup off for this project, then run setup again" >&2
  exit 1
elif [ "$cleanup_status" -ne 0 ]; then
  echo "orca-setup: warning: Orca cleanup not checked; confirm it is off for this project (rule 19)" >&2
fi

# CodeGraph (tools/elf-codegraph rules 6 and 8). Installs the version pinned in
# stack/elf-stack when the CLI is missing and npm is there, warns when another version
# is installed, then builds this worktree's index (--local-only keeps .codegraph/ out of
# git). Never fails setup: CodeGraph only speeds up reading code.
codegraph_pin=$(sed -n 's/^| CodeGraph CLI |[^|]*| \*\*\([0-9][0-9.]*\)\*\* |.*/\1/p' "$worktree/stack/elf-stack/SKILL.md" | head -n 1)
if ! command -v codegraph >/dev/null 2>&1 && [ -n "$codegraph_pin" ] && command -v npm >/dev/null 2>&1; then
  echo "orca-setup: installing CodeGraph $codegraph_pin (npm install -g @colbymchenry/codegraph@$codegraph_pin)"
  npm install -g "@colbymchenry/codegraph@$codegraph_pin" >/dev/null 2>&1 ||
    echo "orca-setup: warning: could not install CodeGraph $codegraph_pin; install it by hand (README, step 8-1)" >&2
  hash -r
fi
if command -v codegraph >/dev/null 2>&1; then
  codegraph_have=$(codegraph --version 2>/dev/null | head -n 1)
  if [ -n "$codegraph_pin" ] && [ "$codegraph_have" != "$codegraph_pin" ]; then
    echo "orca-setup: warning: CodeGraph $codegraph_have is installed, the team pins $codegraph_pin (stack/elf-stack)" >&2
  fi
  codegraph init -y --local-only "$worktree" >/dev/null ||
    echo "orca-setup: warning: codegraph init failed; run codegraph init -y --local-only by hand" >&2
fi

for tracked in _superpowers _openspec _vuejs-ai-skills; do
  [ -d "$tracked" ] || echo "orca-setup: note: $tracked/ is not checked out in this worktree (gitignored; only needed when changing tracked content, see AGENTS.md)"
done
