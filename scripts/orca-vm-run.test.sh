#!/usr/bin/env bash
# Tests scripts/orca-vm-run.sh: which copy of an orca-vm script it runs, and
# that an environment made with one copy is suspended, resumed and destroyed
# the same way by the other. Temporary HOME, fake scripts and a fake vercel
# CLI; nothing reaches Vercel, an SSH host, the real HOME or elf-team-tools.
# Usage: bash scripts/orca-vm-run.test.sh (node and git on PATH).
set -u
here=$(cd "$(dirname "$0")" && pwd)
root=$(mktemp -d "${TMPDIR:-/tmp}/orca-vm-run-test.XXXXXX")
trap 'rm -rf "$root"' EXIT
export GIT_CONFIG_NOSYSTEM=1
pass=0 fail=0 n=0
min=$(sed -nE 's/^tools_min=([0-9]+\.[0-9]+\.[0-9]+).*/\1/p' "$here/orca-vm-run.sh")
IFS=. read -r ma mi pa <<<"$min"
older="v$ma.$((mi - 1)).9"; [ "$mi" -gt 0 ] || older="v$((ma - 1)).99.0"
newer="v$ma.$((mi + 10)).0"
check() { # name, condition result
  if [ "$2" = 0 ]; then pass=$((pass + 1)); echo "ok   $1"; else fail=$((fail + 1)); echo "FAIL $1"; sed 's/^/     /' "$box/out" "$box/err" 2>/dev/null; fi
}
fake() { # file label
  mkdir -p "$(dirname "$1")"
  printf '#!/usr/bin/env bash\nread -r line || true\necho "%s $(basename "$0") args=$* stdin=$line"\nexit 7\n' "$2" >"$1"
}
# setup <clone kind> <clone has script y/n> <frozen y/n>; clone kinds as in orca-setup.test.sh
setup() {
  n=$((n + 1)); box="$root/case$n"; mkdir -p "$box/home" "$box/repo/scripts"
  cp "$here/orca-vm-run.sh" "$box/repo/scripts/"
  [ "$3" = y ] && fake "$box/repo/scripts/orca-vm/vercel-destroy.sh" frozen
  local c="$box/home/.local/share/elf-team-tools"
  [ "$1" = - ] && return 0
  mkdir -p "$c"; [ "$2" = y ] && fake "$c/scripts/orca-vm/vercel-destroy.sh" tools
  [ "$1" = plain ] && return 0
  git init -q "$c"; git -C "$c" add -A; git -C "$c" -c user.name=t -c user.email=t@t commit -q --allow-empty -m c
  case "$1" in
    untagged) ;;
    after:*) git -C "$c" tag "${1#after:}"; git -C "$c" -c user.name=t -c user.email=t@t commit -q --allow-empty -m later ;;
    *) for t in $(printf '%s' "$1" | tr + ' '); do git -C "$c" tag "$t"; done ;;
  esac
}
run() { # script args...: runs the launcher from the repo root, as Orca does
  rc=0
  (cd "$box/repo" && printf 'payload\n' | env -i HOME="$box/home" PATH="/usr/bin:/bin" ./scripts/orca-vm-run.sh "$@") >"$box/out" 2>"$box/err" || rc=$?
}
picks() { # name clone-kind has-script frozen want(tools|frozen)
  setup "$2" "$3" "$4"; run vercel-destroy.sh a b
  check "$1" "$([ "$rc" = 7 ] && grep -qx "$5 vercel-destroy.sh args=a b stdin=payload" "$box/out"; echo $?)"
}
picks "R01 clone on v$min: its copy runs" "v$min" y y tools
picks "R02 clone on $newer (newer, compared as numbers): its copy runs" "$newer" y y tools
picks "R03 clone on v$((ma + 1)).0.0: its copy runs" "v$((ma + 1)).0.0" y y tools
picks "R04 clone on $older (too old): the frozen copy runs" "$older" y y frozen
picks "R05 no clone: the frozen copy runs" - n y frozen
picks "R06 clone HEAD one commit after v$min (not on a tag): the frozen copy runs" "after:v$min" y y frozen
picks "R07 clone on v$min-rc.1: the frozen copy runs" "v$min-rc.1" y y frozen
picks "R08 clone with v$min and zzz on HEAD: the frozen copy runs" "v$min+zzz" y y frozen
picks "R09 clone without a tag: the frozen copy runs" untagged y y frozen
picks "R10 clone folder that is not a Git repo: the frozen copy runs" plain y y frozen
picks "R11 clone on v$min without the script: the frozen copy runs" "v$min" n y frozen
picks "R11b clone on v$ma.$mi.$((pa + 1)) (one patch above): its copy runs" "v$ma.$mi.$((pa + 1))" y y tools
[ "$pa" -gt 0 ] && picks "R11c clone on v$ma.$mi.$((pa - 1)) (one patch below): the frozen copy runs" "v$ma.$mi.$((pa - 1))" y y frozen
setup - n n; run vercel-destroy.sh
check "R12 no clone, no frozen copy: exit 1 with a message" "$([ "$rc" = 1 ] && grep -q 'update .*elf-team-tools' "$box/err"; echo $?)"
setup "v$min" y y; run ../../etc/passwd
check "R13 a name that is not a lifecycle script: exit 2, nothing runs" "$([ "$rc" = 2 ] && [ ! -s "$box/out" ]; echo $?)"

# R14-R16: the real lifecycle scripts of this repo with a fake vercel CLI. The
# frozen copy runs as an environment made before the switch recorded it
# (./scripts/orca-vm/vercel-*.sh); the clone copy runs through the launcher.
# Both must make the same vercel calls from the same per-user state file.
n=$((n + 1)); box="$root/case$n"; mkdir -p "$box/home/bin" "$box/repo/scripts"
cp "$here/orca-vm-run.sh" "$box/repo/scripts/"; cp -R "$here/orca-vm" "$box/repo/scripts/"
c="$box/home/.local/share/elf-team-tools"; mkdir -p "$c/scripts"; cp -R "$here/orca-vm" "$c/scripts/"
git init -q "$c"; git -C "$c" add -A; git -C "$c" -c user.name=t -c user.email=t@t commit -q -m c; git -C "$c" tag "v$min"
ln -s "$(command -v node)" "$box/home/bin/node"
printf '#!/bin/sh\necho "$*" >> "$HOME/calls"\ncase "$2" in list|stop|remove) exit 0 ;; *) exit 91 ;; esac\n' >"$box/home/bin/vercel"
chmod +x "$box/home/bin/vercel"
echo '{"snapshotId":"snap","authSourceSnapshotId":"base","scope":"s","project":"p"}' >"$box/home/state.json"
payload='{"recipeResult":{"userData":{"resourceId":"orca-vercel-sandbox-i1"}}}'
life() { # command line as Orca runs it
  : >"$box/home/calls"; rc=0
  (cd "$box/repo" && printf '%s' "$payload" | env -i HOME="$box/home" PATH="$box/home/bin:/usr/bin:/bin" GH_TOKEN=fixture \
    ORCA_VM_INSTANCE_ID=i1 ORCA_RECIPE_ID=vercel-sandbox ORCA_VERCEL_STATE_FILE="$box/home/state.json" sh -c "$1") >"$box/out" 2>"$box/err" || rc=$?
  printf 'rc=%s\n' "$rc"; cat "$box/home/calls"
}
for step in suspend:stop destroy:list; do
  call=${step#*:}; step=${step%%:*}
  old=$(life "./scripts/orca-vm/vercel-$step.sh")
  new=$(life "./scripts/orca-vm-run.sh vercel-$step.sh")
  check "R1$([ $step = suspend ] && echo 4 || echo 5) $step: frozen copy (recorded before the switch) and clone copy make the same calls" \
    "$([ "$old" = "$new" ] && printf '%s\n' "$old" | grep -qx 'rc=0' && printf '%s\n' "$old" | grep -q "^sandbox $call .*orca-vercel-sandbox-i1"; echo $?)"
done
# R16: the launcher really ran the clone's copy above (a broken clone copy fails).
printf '#!/usr/bin/env bash\necho clone-copy-ran >&2\nexit 5\n' >"$c/scripts/orca-vm/vercel-destroy.sh"
git -C "$c" -c user.name=t -c user.email=t@t commit -q -am broken; git -C "$c" tag -d "v$min" >/dev/null; git -C "$c" tag "v$min"
life "./scripts/orca-vm-run.sh vercel-destroy.sh" >/dev/null
check "R16 the launcher ran the clone copy, not the frozen one" "$([ "$rc" = 5 ] && grep -q clone-copy-ran "$box/err"; echo $?)"

echo "PASS $pass FAIL $fail SKIP 0"
[ "$fail" -eq 0 ]
