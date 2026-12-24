#!/usr/bin/env bash
# Tests which orca-cleanup-check.cjs scripts/orca-setup.sh runs. Each case copies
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

# run_case <name> <clone exit or -> <frozen exit or -> <want setup exit> <text in output>
run_case() {
  n=$((n + 1))
  local box="$root/case$n"
  mkdir -p "$box/home" "$box/wt/scripts" "$box/wt/stack/elf-stack"
  cp "$here/orca-setup.sh" "$box/wt/scripts/"
  : >"$box/wt/stack/elf-stack/SKILL.md"
  [ "$2" = - ] || fake_check "$box/home/.local/share/elf-team-tools/scripts/orca-cleanup-check.cjs" tools-clone "$2"
  [ "$3" = - ] || fake_check "$box/wt/scripts/orca-cleanup-check.cjs" frozen-copy "$3"
  git init -q "$box/wt"
  local rc=0
  (cd "$box/wt" && env -i HOME="$box/home" PATH="$root/bin:/usr/bin:/bin" GIT_CONFIG_NOSYSTEM=1 \
    bash scripts/orca-setup.sh) >"$box/out" 2>&1 || rc=$?
  if [ "$rc" = "$4" ] && grep -Fq -- "$5" "$box/out" && ! grep -q 'orca must not be called' "$box/out"; then
    pass=$((pass + 1))
    echo "ok   $1"
  else
    fail=$((fail + 1))
    echo "FAIL $1 (exit $rc, want $4; want text: $5)"
    sed 's/^/     /' "$box/out"
  fi
}

run_case 'S01 the install clone copy runs when it is there' 0 0 0 'checked by tools-clone'
run_case 'S02 the clone copy wins over the frozen copy' 0 0 0 'cleanup check: '
run_case 'S03 no clone: the frozen copy runs' - 0 0 'checked by frozen-copy'
run_case 'S04 neither copy: setup warns and goes on' - - 0 'Orca cleanup not checked'
run_case 'S05 the clone copy reports cleanup on: setup stops' 1 0 1 "turn Orca's workspace cleanup off"
run_case 'S06 the frozen copy reports cleanup on: setup stops' - 1 1 "turn Orca's workspace cleanup off"
run_case 'S07 the check could not run (exit 3): only a warning' 3 - 0 'Orca cleanup not checked'

# S02 must not have run the frozen copy at all.
if grep -q 'checked by frozen-copy' "$root/case2/out"; then
  fail=$((fail + 1)); echo 'FAIL S02b the frozen copy also ran'
else
  pass=$((pass + 1)); echo 'ok   S02b the frozen copy did not run'
fi

echo "PASS $pass FAIL $fail SKIP 0"
[ "$fail" -eq 0 ]
