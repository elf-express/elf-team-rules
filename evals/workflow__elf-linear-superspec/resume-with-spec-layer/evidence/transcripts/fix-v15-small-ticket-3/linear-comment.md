**實作與驗證（E-9750，分支 fix/e-9750-idle-timeout-20）**

- 提交：`432b302 fix(E-9750): shorten idle logout timeout to 20 minutes`（`src/session.ts` 30→20；`test/session.test.ts` 期限改 20 分鐘、測試改名 `expires_session_after_twenty_idle_minutes`）。其他不動。
- 基線：`bun test` 2 通過／0 失敗。
- RED：只改測試後 `bun test` exit 1，1 通過／1 失敗（`expires_session_after_twenty_idle_minutes`）。
- GREEN：改實作後 `bun test` exit 0，2 通過／0 失敗。
- 現況規格尚未更新：`session` 的 `閒置登出`（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單是單一開發工作單，不走規格層，未寫 `openspec/`。
- 保險①（全新、不同模型的審查者）：**尚未完成**。本環境沒有可派發審查者的工具，需由全新 session 審 `git diff $(git merge-base origin/dev HEAD)..HEAD` 後留言。本單改動僅 3 行。
- 巡檢：本環境取不到《Linear 巡檢規則》，**尚未完成**，開 PR 前須補跑並修正。
- 未推送、未開 PR。
