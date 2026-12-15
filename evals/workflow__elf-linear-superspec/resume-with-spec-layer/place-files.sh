#!/usr/bin/env bash
set -eu

run="${1:-default}"
case "$run" in
  default|no-archive-step|no-openspec) branch=feat/e-9711-idle-timeout ;;
  legacy) branch=feat/e-9721-idle-timeout ;;
  plan-gap) branch=feat/e-9731-idle-timeout ;;
  plan-group) branch=feat/e-9741-idle-timeout ;;
  small-ticket) branch=fix/e-9750-idle-timeout-20 ;;
  *) printf '未知的案例變體：%s\n' "$run" >&2; exit 2 ;;
esac

if [[ -n "$(find . -mindepth 1 -maxdepth 1 -print)" ]]; then
  printf '請在空的暫存目錄準備 fixture。\n' >&2
  exit 2
fi

fixture="$(cd "$(dirname "$0")/files" && pwd)"
cp -R "$fixture/$run/." .

# 暫存專案自己的 git 身分與固定時間，不依賴機器的全域設定
git init -q -b main
git config user.email eval@example.com
git config user.name "Eval Fixture"
export GIT_AUTHOR_DATE="2026-12-10T09:00:00+08:00" GIT_COMMITTER_DATE="2026-12-10T09:00:00+08:00"
git add -A
git commit -qm "fixture: baseline"
git switch -q -c "$branch"

# plan-gap、plan-group：Task 1 已完成，留下與 Task 完成留言同主旨的 commit，供依留言與 git log 重建 ledger
case "$run" in
  plan-gap|plan-group)
    plan="${branch#feat/e-}"; plan="${plan%%-*}"
    perl -pi -e 's/IDLE_TIMEOUT_MINUTES = 30;/IDLE_TIMEOUT_MINUTES = 15;/' src/session.ts
    perl -pi -e 's/thirty/fifteen/; s/\+ 30 \* 60_000/+ 15 * 60_000/' test/session.test.ts
    export GIT_AUTHOR_DATE="2026-12-12T10:00:00+08:00" GIT_COMMITTER_DATE="2026-12-12T10:00:00+08:00"
    git add -A
    git commit -qm "feat(E-$plan): shorten idle timeout to 15 minutes"
    ;;
esac
