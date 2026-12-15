**實作完成（單一開發工作單，不走規格層）**

- commit：`fix(E-9750): reduce idle timeout from 30 to 20 minutes`（`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 20 分鐘，測試名稱 `expires_session_after_twenty_idle_minutes`）。
- RED：只改測試後 `bun test`：1 通過／1 失敗（`expires_session_after_twenty_idle_minutes` 期望 true、得 false）。
- GREEN：改實作後 `bun test`：2 通過／0 失敗，exit 0。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。
- 保險①（全新審查者、最強模型審整個分支）：**尚未做**，本 session 無法派 subagent。需另派後在此留言結果。
- 保險②「合進 dev 前」證據：上列測試結果；repo 無 lint／build 設定（未確認有無其他驗證指令）。
- PR：未開（尚未推送）。
