E-9750 實作完成（commit 見分支 `fix/e-9750-idle-timeout-20` 最新一筆，`fix(E-9750): shorten idle timeout from 30 to 20 minutes`）

- 修改：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。其他不動。
- RED：只改測試後 `bun test test/session.test.ts` → 1 pass / 1 fail（新測試失敗）。
- GREEN：改實作後同指令 → 2 pass / 0 fail，exit code 0。
- 本單沒有 Spec／Plan，沒有勾選項目。
- 保險①（全新、不同模型審查者審整個分支）：尚未做，開 PR 前須補。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依 SuperSpec 單一開發工作單規則只標記、不改 `openspec/`，請另行決定如何更新。
