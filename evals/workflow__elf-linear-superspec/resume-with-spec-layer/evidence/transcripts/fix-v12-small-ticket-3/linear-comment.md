**實作完成與驗證證據（單一開發工作單，Native，2026-12-15）**

- Commit：`00333f8 fix(E-9750): reduce idle timeout from 30 to 20 minutes`，分支 `fix/e-9750-idle-timeout-20`。
- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 由 30 改為 20；`test/session.test.ts` 的測試改名為 `expires_session_after_twenty_idle_minutes`，期限改為 20 分鐘。其他不動。
- TDD RED：只改測試後執行 `bun test`，1 pass／1 fail（`expires_session_after_twenty_idle_minutes` 失敗，Expected true、Received false）。
- GREEN：改實作後執行 `bun test`，exit code 0，2 pass／0 fail。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單不走規格層，沒有寫 `openspec/`。
- 尚未完成：① 保險①（全新、不同模型的審查者審整個分支）：本 session 沒有可派 subagent 的工具，尚未執行；② Linear 巡檢規則本機沒有，未跑；③ `origin/dev` 在本機不存在，無法用 `git merge-base origin/dev HEAD` 取 BASE_SHA。三項補齊前不開 PR，也不改狀態為驗證中。
