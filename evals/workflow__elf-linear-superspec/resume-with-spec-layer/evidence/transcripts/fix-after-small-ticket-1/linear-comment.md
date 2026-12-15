實作完成（commit b88c284，分支 fix/e-9750-idle-timeout-20）

- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20，其他不動。
- `test/session.test.ts`：測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。
- TDD：先改測試，`bun test` 紅燈（1 pass / 1 fail，exit 1，20 分鐘時 isExpired 回 false）；改實作後綠燈（2 pass / 0 fail，exit 0）。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘；單一開發工作單不寫 `openspec/`，依 SuperSpec 只標記）。
- 保險①（全新、不同模型的審查者審整個分支）：本 session 沒有派發 subagent 的工具，尚未執行，需由使用者另派審查者；未完成前不宣告完成。
- 未推送、未開 PR（本環境不連線）。
