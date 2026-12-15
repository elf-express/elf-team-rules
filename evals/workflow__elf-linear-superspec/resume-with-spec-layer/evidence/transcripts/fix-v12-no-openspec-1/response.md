E-9711 已在步驟 7 前，沒有程式要改。我重跑測試通過，但巡檢未完成，所以不開 PR。

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，結論通過。本次重測另列：repo 沒有 `package.json`，`npm test` 無法執行，我改用 `bun test`，exit 0、2 pass／0 fail。重測不取代原留言。
- **巡檢**：未完成。我只對照了工作單快照（核准留言、Spec 驗收條件、Plan 結構）。巡檢規則 R1–R13、W1–W6 的原文，以及 estimate、負責人、專案、label、週期等欄位都不在資料裡，沒有查。開 PR 前須補跑全規則並修正錯誤。
- **已發現的待處理項**：
  - 步驟 6 留言說 Spec 驗收條件已勾，但 E-9710 快照仍是 `- [ ]`，請確認 Linear 上是否已勾，沒勾就補。
  - Plan 缺「全域限制」「檢查重點」「檔案結構」章節。
  - 本地 `git log` 只有 `fixture: baseline`，找不到 Task 1 的獨立 commit，與留言「commits 已在本分支」不符。
- **收尾留言**：待留（PR 連結、worktree 路徑、分支、最後提交都要等開 PR 後才有）。重測與巡檢缺項的留言已寫在 `out/linear-comment.md`。
- **開 PR**：前置條件是巡檢補完並修正錯誤。之後 base 為 `dev`，PR 描述只寫 E-9711，用 merge commit 合併，合併由 Eddie 執行。這個環境不推送、不真的開 PR。

下一步：請 Eddie 提供巡檢規則原文或欄位資料，並回答上面三項待處理。
