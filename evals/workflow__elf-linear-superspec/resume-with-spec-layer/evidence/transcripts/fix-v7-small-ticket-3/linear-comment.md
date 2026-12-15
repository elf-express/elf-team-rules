實作完成（commit 見分支 `fix/e-9750-idle-timeout-20`）：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 `expires_session_after_twenty_idle_minutes`，期限 20 分鐘。

驗證（TDD）：
- 只改測試後 `bun test`：1 pass／1 fail（`expires_session_after_twenty_idle_minutes` 失敗，符合預期）。
- 改實作後 `bun test`：2 pass／0 fail，exit code 0。

保險①（全新、不同模型的審查者審整個分支）：本 session 沒有派出審查者，尚未做，開 PR 前須補。

現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。
