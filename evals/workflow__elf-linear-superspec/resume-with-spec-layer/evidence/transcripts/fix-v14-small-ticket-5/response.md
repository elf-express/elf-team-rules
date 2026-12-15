本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

- **做了什麼**：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試期限與名稱（`expires_session_after_twenty_idle_minutes`）一併改好。已 commit：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`。
- **結果**：`bun test` 基線 2 過 0 敗；先改測試，確認失敗（1 過 1 敗）；改實作後 2 過 0 敗，exit 0。證據寫在 `out/linear-comment.md`。
- **下一步／未完成**：
  - 保險①（全新、最強模型的審查者審整個分支）**尚未做**，這個環境我沒有派發 subagent 的工具，所以不能說本單已完成。請另派審查者，`BASE_SHA` 用 `git merge-base origin/dev HEAD`。
  - 步驟 6 驗證留言：本次實測已記在上述留言，原驗證留言未確認。
  - 巡檢：本機只有這張單的快照，沒有 Linear 巡檢規則，**巡檢尚未完成**，開 PR 前須補跑全規則。
  - 收尾留言與開 PR（base 為 `dev`）：審查與巡檢完成後再做，這個環境不推送。
- **需要你知道**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依規定本單不改規格，只在留言標註「現況規格尚未更新」。若要同步規格，請另開單。
