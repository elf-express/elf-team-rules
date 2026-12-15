實作完成（commit 見分支 fix/e-9750-idle-timeout-20，主旨 `fix(E-9750): shorten idle timeout from 30 to 20 minutes`）。
- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20，其他不動。
- `test/session.test.ts`：測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。
- RED：只改測試後執行 `bun test test/session.test.ts`，1 pass / 1 fail（20 分鐘時 `isExpired` 回 false）。
- GREEN：改實作後同指令，2 pass / 0 fail。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。
- 尚未做：保險①（全新、最強模型的審查者審整個分支）。本 session 沒有派發 subagent 的工具，需另行審查。
