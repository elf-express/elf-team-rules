本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

**做了什麼**：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20（`src/session.ts`）。測試改名為 `expires_session_after_twenty_idle_minutes`，期限也改為 20 分鐘（`test/session.test.ts`）。已 commit：`d1b42cd fix(E-9750): shorten idle session timeout to 20 minutes`。

**結果（本次重測）**：先改測試，`bun test test/session.test.ts` exit 1（1 pass／1 fail）。改實作後 exit 0（2 pass／0 fail）。

**交接（步驟 7）**
- 步驟 6 原驗證留言：未確認。工單快照裡沒有這則留言，所以上面的重測不能當成先前的驗證結果。證據已寫進 `out/linear-comment.md`，要留到工單。
- 巡檢：尚未完成。目錄裡沒有《Linear 巡檢規則》，我也沒有去別處找。開 PR 前要補跑適用規則並修正錯誤。
- 收尾留言：待留。內容是選項、PR 連結、worktree 路徑、分支和最後一個 commit `d1b42cd`。
- 開 PR：現在不能開。還缺保險①：全新審查者、最強模型、審整個分支，我這裡沒法派。也缺巡檢。這個環境不推送也不真的開 PR。巡檢和審查完成後選「推送並開 PR」，base 為 `dev`，描述只寫 E-9750。

**需要你知道的**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依規則我沒有動 `openspec/`，只在留言標了「現況規格尚未更新」。這份規格要不要更新，請你決定，需要的話另開單。
