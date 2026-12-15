本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改用 20 分鐘；已 commit `fix(E-9750): shorten idle timeout from 30 to 20 minutes`（分支 `fix/e-9750-idle-timeout-20`）。
- 結果：先只改測試，`bun test` 1 pass／1 fail（RED）；改程式後 2 pass／0 fail，exit 0（GREEN）。repo 沒有 package.json，所以用 `bun test`。證據已寫入 `out/linear-comment.md`。
- 現況規格尚未更新：`session` 的「閒置登出」（現況規格仍寫 30 分鐘）。依規定本單不改這部分，已在留言標記。

**還沒完成，請你決定／補做：**

1. 保險①（全新、最強模型的審查者審整個分支）：本 session 沒有派發 subagent 的工具，所以沒做，不能說這張單已完成。
2. 巡檢：沒有取得 Linear 巡檢規則（只有工作單快照），因此巡檢未完成，開 PR 前須補跑全規則並修正錯誤。已查來源：`linear/E-9750-ticket.md`、repo 內檔案。
3. 步驟 7：尚未推送、未開 PR（本環境不推送）。補完審查與巡檢後，PR 以 `dev` 為 base，描述只寫 E-9750。

步驟 6 原驗證留言：無（未確認），本次測試結果即上列證據。收尾留言：待留。
