本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

**做了什麼**：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試改為 20 分鐘，名稱為 `expires_session_after_twenty_idle_minutes`。已 commit：`fix(E-9750): reduce idle timeout from 30 to 20 minutes`。

**結果**：
- 只改測試時，`bun test` 結果為 1 pass、1 fail，失敗原因符合預期。
- 改完實作後，`bun test` 結果為 2 pass、0 fail。
- 留言已寫入 `out/linear-comment.md`。

**現況規格**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。單一開發工作單不改 `openspec/`，所以只在留言標記「現況規格尚未更新」。若要同步規格，請另開工作單。

**步驟 7 交接**
- 步驟 6 原驗證留言：未確認，工作單快照裡沒有。本次重測的 `bun test` 為 2 pass、0 fail，已寫進待留的留言。
- 巡檢：尚未完成。快照裡沒有巡檢規則 R1–R13，所以還沒查。開 PR 前須補跑適用規則並修正錯誤。
- 收尾留言：待留。內容要有選項、PR 連結、worktree 路徑、分支和最後一個提交。
- 開 PR：前置條件是巡檢完成、審查完成（步驟 5-1：全新審查者、最強模型、審整個分支）。這個環境不推送也不開 PR。
