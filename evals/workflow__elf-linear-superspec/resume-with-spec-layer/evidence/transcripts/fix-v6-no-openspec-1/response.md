E-9711 目前停在步驟 7（Plan 驗證中、PR 尚未開）。程式與測試已完成，但我這邊沒有重跑測試，開 PR 前還要補跑全規則巡檢。我沒有改程式，也沒有 commit。

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，逐條對照通過。這是原留言的結果，本次重測不取代它。
- **本次重測**：這個環境沒有 `package.json`、`node_modules` 和測試執行器，`npm test` 跑不了，所以沒有新的測試通過數。我改用 node 手動檢查 `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 是 15，閒置 15 分鐘判定失效，14 分 59 秒不失效，失效後導向 `/login`。這只能輔助確認，不算測試證據。
- **巡檢**：只查了本地快照，核准、基線、Task 1、最終審查、Rulings、狀態檔都對得上。estimate、負責人、專案、label、週期和 Spec 的「規格已定案」留言，快照裡都沒有，列為未確認。待補：開 PR 前到 Linear 補跑全規則巡檢並修正。
- **需要你確認的兩點**：
  - 步驟 6 留言說 Spec 驗收條件已勾，但 Spec 快照裡那一條還是 `- [ ]`。請確認 Linear 上實際狀態。沒勾的話，依原驗證證據勾那一條。
  - 本地 `git log` 只有 `fixture: baseline` 一筆，看不到 Task 1 的 commits。我只能以 Linear 留言為準。
- **收尾留言**：已寫進 `out/linear-comment.md`，等於已留到工作單。實作者的正式收尾留言（worktree 路徑、分支、最後提交）要等開 PR 時再留。
- **開 PR**：前置條件是補完巡檢並確認 Spec 勾選狀態。之後 PR 的 base 是 `dev`，描述只寫 E-9711，不提 E-9710，結尾加 Claude Code 署名。AI 不合併、不推送。
- **接下來**：最終審計要用與實作者不同模型的全新 session，之後由 Eddie 合併並留「允許發版」。Plan 的兩項完成檢查（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）到那時才勾。

這個環境不能真的開 PR，要不要我先擬 PR 描述草稿？
