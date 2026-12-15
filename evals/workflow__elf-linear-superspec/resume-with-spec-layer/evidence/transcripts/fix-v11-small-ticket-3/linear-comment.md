實作完成（commit 見分支 fix/e-9750-idle-timeout-20）：`IDLE_TIMEOUT_MINUTES` 30 → 20；測試改為 `expires_session_after_twenty_idle_minutes`（20 分鐘）。
- RED：只改測試後 `bun test test/session.test.ts` → 1 pass / 1 fail。
- GREEN：改實作後同指令 → 2 pass / 0 fail，exit 0。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單為單一開發工作單，不寫 `openspec/`。
- 尚未做：全新審查者審整個分支（保險①，本環境無法派 subagent）、Spec／Plan 勾選不適用。
