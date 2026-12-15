實作完成（commit 見分支 `fix/e-9750-idle-timeout-20` 最新提交）。

- 基線：`bun test` exit 0，2 通過／0 失敗。
- RED：測試改為 `expires_session_after_twenty_idle_minutes`（20 分鐘）後，`bun test` exit 1，1 通過／1 失敗。
- GREEN：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20 後，`bun test` exit 0，2 通過／0 失敗。
- 變更範圍僅 `src/session.ts`、`test/session.test.ts`。

現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單為單一開發工作單，不寫 `openspec/`。

保險①（全新、不同模型的審查者）尚未做：本 session 沒有派發 subagent 的工具，待審計員或另一個 session 審查後才可改驗證中、開 PR。
