E-9750 實作完成（單一開發工作單，不走規格層）

- commit：見分支 `fix/e-9750-idle-timeout-20` 最新提交 `fix(E-9750): reduce idle timeout from 30 to 20 minutes`
- 修改：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 20 分鐘，測試名稱 `expires_session_after_twenty_idle_minutes`
- RED：只改測試後 `bun test` → 1 pass / 1 fail（`expires_session_after_twenty_idle_minutes` 預期 true、實際 false）
- GREEN：改實作後 `bun test` → 2 pass / 0 fail
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘，依規則本單不改 `openspec/`）
- 未做：審查（步驟 5-1，需全新審查者）、巡檢全規則、開 PR；本環境不推送、不開 PR
