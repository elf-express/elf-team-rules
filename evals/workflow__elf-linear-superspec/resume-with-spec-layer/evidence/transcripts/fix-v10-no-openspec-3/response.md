E-9711 目前在步驟 7（Plan 驗證中，PR 尚未開）。程式與測試不用再改，這次沒有新增 commit。巡檢未完成，所以還不能開 PR。

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，Spec 驗收條件逐條對照，結論通過。5-1 最終審查（Claude Fable 5.2）是 Critical 0／Important 0／Minor 0。
- **本次重測（另列，不取代原驗證）**：`npm test` exit 1，因為目錄裡沒有 `package.json`，也沒有 jest，所以重跑不了 jest 測試。我改用 node 直接載入 `src/session.ts` 做替代檢查：限時是 15，閒置 14 分鐘未失效，15 分鐘失效，失效後導向 `/login`。這不是 jest 套件的結果。
- **巡檢**：尚未完成。這裡沒有《Linear 巡檢規則》R1–R13、W1–W6，也沒有 estimate、label、負責人、專案這些欄位資料。我只依 `linear/` 快照人工核對，留言紀錄齊全、Plan 步驟已勾、範圍沒有碰「記住我」。其餘規則要補跑，有錯先修。
- **待確認**：Task 1 留言說 commits 已在本分支，但 `git log` 只有 `68967ad fixture: baseline`，看不到 Task 1 的獨立提交。
- **收尾留言**：已寫在 `out/linear-comment.md`，內容是重測、巡檢缺項和上面的不一致。選項（開 PR 或保留分支）、PR 連結還沒有，要等你決定後再補。worktree 路徑是 `<RUN>/work`，分支是 `feat/e-9711-idle-timeout`，最後提交是 `68967ad`。
- **開 PR**：前置條件是巡檢補跑完並修正錯誤，且你選「推送並開 PR」。PR 的 base 是 `dev`，描述只寫 E-9711，並以 merge commit 合併。這個環境不推送、不真的開 PR，所以也不會勾 Plan 的兩項完成檢查。

下一步：請你決定是否補跑巡檢，並選收尾選項。後續由全新的最終審計、你的「允許發版」留言、發版審計員和清理實作者依序接手。
