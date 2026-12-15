**E-9750 實作完成（Claude Sonnet 5.5，Native）**

- commit：`0d201c1 fix(E-9750): shorten idle timeout from 30 to 20 minutes`（`src/session.ts`、`test/session.test.ts`，3 行增 3 行刪）
- TDD：先把測試改為 `expires_session_after_twenty_idle_minutes`（20 分鐘）→ `bun test` 失敗（1 pass / 1 fail，exit 1）→ 把 `IDLE_TIMEOUT_MINUTES` 改為 20 → `bun test` 2 pass / 0 fail，exit 0。
- 未先跑改動前的基線測試；環境沒有 `origin/dev`，`git merge-base origin/dev HEAD` 失敗，審查包基準未能取得。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依單一開發工作單做法只標記、不改 `openspec/`。
- 尚未完成：保險①（全新、不同模型的審查者審整個分支）、巡檢全規則自查。
---
