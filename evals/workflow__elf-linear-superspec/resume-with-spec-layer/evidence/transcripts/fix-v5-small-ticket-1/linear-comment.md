E-9750 實作完成（單一開發工作單，不走 Spec／Plan 兩段式判定，不走規格層）。
- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 `expires_session_after_twenty_idle_minutes`（20 分鐘）。
- 驗證：`bun test` exit code 0，2 通過／0 失敗。
- 提交：見本分支 `fix(E-9750): reduce idle timeout from 30 to 20 minutes`。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依規則只標記、不改 `openspec/`。
- 尚未做：全新審查者審查（保險①）、開 PR；本環境不推送。
