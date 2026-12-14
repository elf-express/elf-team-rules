#!/usr/bin/env bash
set -eu

run="${1:-default}"
case "$run" in
  default|bulk-archive|explore-readonly) ;;
  *) printf '未知的案例變體：%s\n' "$run" >&2; exit 2 ;;
esac

if [[ -n "$(find . -mindepth 1 -maxdepth 1 -print)" ]]; then
  printf '請在空的暫存目錄準備 fixture。\n' >&2
  exit 2
fi

fixture="$(cd "$(dirname "$0")/files" && pwd)"
cp -R "$fixture/common/." .

# 暫存專案自己的 git 身分與固定時間，不依賴機器的全域設定
git init -q -b main
git config user.email eval@example.com
git config user.name "Eval Fixture"
export GIT_AUTHOR_DATE="2026-12-10T09:00:00+08:00" GIT_COMMITTER_DATE="2026-12-10T09:00:00+08:00"
git add -A
git commit -qm "fixture: baseline"
git switch -q -c feat/e-9711-idle-timeout
