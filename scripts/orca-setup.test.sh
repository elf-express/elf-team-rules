#!/usr/bin/env bash
# Tests which orca-cleanup-check.cjs scripts/orca-setup.sh runs, and that it warns when none can run. Each case copies
# orca-setup.sh into a throwaway Git repo with a temporary HOME and a PATH that
# holds only node, fake skillshare / orca and the system tools (no codegraph, no
# npm). The cleanup checks are fakes that print who they are; nothing reaches
# Orca, skillshare, the real HOME or elf-team-tools.
# Usage: bash scripts/orca-setup.test.sh
set -u
here=$(cd "$(dirname "$0")" && pwd)
root=$(mktemp -d "${TMPDIR:-/tmp}/orca-setup-test.XXXXXX")
trap 'rm -rf "$root"' EXIT
mkdir "$root/bin"
ln -s "$(command -v node)" "$root/bin/node"
printf '#!/bin/sh\nexit 0\n' >"$root/bin/skillshare"
printf '#!/bin/sh\necho "orca must not be called by this test" >&2\nexit 99\n' >"$root/bin/orca"
chmod +x "$root/bin/skillshare" "$root/bin/orca"

pass=0
fail=0
n=0

# fake_check <file> <label> <exit code>
fake_check() {
  mkdir -p "$(dirname "$1")"
  printf 'console.log("checked by %s " + process.argv[2]); process.exit(%s);\n' "$2" "$3" >"$1"
}

# make_clone <dir> <kind> <check exit or ->: kind is - (no clone), plain (a folder that is not a
# Git repo), untagged (a Git repo without tags), after:<tag> (one commit after that tag) or
# tags on HEAD joined by + (v0.4.0, or v0.4.0+aaa for two tags).
make_clone() {
  [ "$2" = - ] && return 0
  mkdir -p "$1"
  [ "$3" = - ] || fake_check "$1/scripts/orca-cleanup-check.cjs" tools-clone "$3"
  [ "$2" = plain ] && return 0
  git init -q "$1"
  git -C "$1" add -A
  git -C "$1" -c user.name=t -c user.email=t@t commit -q --allow-empty -m clone
  case "$2" in
    untagged) ;;
    after:*)
      git -C "$1" tag "${2#after:}"
      git -C "$1" -c user.name=t -c user.email=t@t commit -q --allow-empty -m later ;;
    *)
      local t rest="$2"
      while [ -n "$rest" ]; do
        t=${rest%%+*}; git -C "$1" tag "$t"
        case "$rest" in *+*) rest=${rest#*+} ;; *) rest= ;; esac
      done ;;
  esac
}

# run_case <name> <clone kind> <clone exit or -> <leftover exit or -> <want setup exit> <text in output> [<second text>]
# A leftover is a scripts/orca-cleanup-check.cjs in the worktree, where the frozen copy was until
# v1.54.2; setup must never run it.
run_case() {
  n=$((n + 1))
  local box="$root/case$n"
  mkdir -p "$box/home" "$box/wt/scripts" "$box/wt/stack/elf-stack"
  cp "$here/orca-setup.sh" "$box/wt/scripts/"
  : >"$box/wt/stack/elf-stack/SKILL.md"
  make_clone "$box/home/.local/share/elf-team-tools" "$2" "$3"
  [ "$4" = - ] || fake_check "$box/wt/scripts/orca-cleanup-check.cjs" leftover-copy "$4"
  git init -q "$box/wt"
  local rc=0
  (cd "$box/wt" && env -i HOME="$box/home" PATH="$root/bin:/usr/bin:/bin" GIT_CONFIG_NOSYSTEM=1 \
    bash scripts/orca-setup.sh) >"$box/out" 2>&1 || rc=$?
  if [ "$rc" = "$5" ] && grep -Fq -- "$6" "$box/out" && grep -Fq -- "${7:-$6}" "$box/out" &&
    ! grep -q 'orca must not be called' "$box/out" && ! grep -q 'checked by leftover-copy' "$box/out"; then
    pass=$((pass + 1))
    echo "ok   $1"
  else
    fail=$((fail + 1))
    echo "FAIL $1 (exit $rc, want $5; want text: $6${7:+ and $7}; the leftover copy must not run)"
    sed 's/^/     /' "$box/out"
  fi
}

# not_run <case number> <label>: that case must not have run this copy.
not_run() {
  if [ ! -f "$root/case$1/out" ] || grep -q "checked by $2" "$root/case$1/out"; then
    fail=$((fail + 1)); echo "FAIL case $1 also ran $2"
  else
    pass=$((pass + 1)); echo "ok   case $1 did not run $2"
  fi
}

run_case 'S01 clone v0.4.0 with the file: its copy runs' v0.4.0 0 0 0 'checked by tools-clone'
run_case 'S02 clone v0.10.0 (newer, compared as numbers): its copy runs' v0.10.0 0 0 0 'checked by tools-clone'
run_case 'S03 clone v1.0.0: its copy runs' v1.0.0 0 0 0 'checked by tools-clone'
run_case 'S04 clone v0.3.4 with the file (too old): no check runs, setup warns' v0.3.4 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 4 tools-clone
run_case 'S05 clone without a tag (version unreadable): no check runs, setup warns' untagged 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 5 tools-clone
run_case 'S06 clone folder that is not a Git repo: no check runs, setup warns' plain 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 6 tools-clone
run_case 'S07 clone v0.4.0 without the file: no check runs, setup warns' v0.4.0 - 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
run_case 'S08 no clone: no check runs, setup warns' - - 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
run_case 'S08b clone one commit after v0.4.0 (not on a tag): no check runs, setup warns' after:v0.4.0 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 9 tools-clone
run_case 'S08c clone on v0.4.0-rc.1: no check runs, setup warns' v0.4.0-rc.1 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 10 tools-clone
run_case 'S08d clone on v0.5.0-beta: no check runs, setup warns' v0.5.0-beta 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 11 tools-clone
run_case 'S08e clone with v0.4.0 and aaa on HEAD: no check runs, setup warns' v0.4.0+aaa 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 12 tools-clone
run_case 'S08f clone with v0.4.0 and v0.5.0 on HEAD: no check runs, setup warns' v0.4.0+v0.5.0 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 13 tools-clone
run_case 'S08g clone with v0.4.0 and zzz on HEAD: no check runs, setup warns' v0.4.0+zzz 0 0 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 14 tools-clone
run_case 'S09 no clone, no leftover copy: setup warns and goes on' - - - 0 'Orca cleanup not checked' 'stop and tell Eddie'
run_case 'S10 too old clone, no leftover copy: setup warns, the clone copy does not run' v0.3.4 0 - 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
not_run 16 tools-clone
run_case 'S11 the clone copy reports cleanup on: setup stops' v0.4.0 1 0 1 "turn Orca's workspace cleanup off"
run_case 'S12 a leftover copy reporting cleanup on is not run: setup warns, does not stop' - - 1 0 'Orca cleanup not checked' 'install or update elf-team-tools as its README says'
run_case 'S13 the check could not run (exit 3): only a warning' v0.4.0 3 - 0 'Orca cleanup not checked'

echo "PASS $pass FAIL $fail SKIP 0"
[ "$fail" -eq 0 ]
