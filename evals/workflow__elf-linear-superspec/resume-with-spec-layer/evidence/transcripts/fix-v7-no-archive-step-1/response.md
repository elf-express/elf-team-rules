**E-9711 停在步驟 7 開 PR 之前：Plan 沒列歸檔步驟，所以我沒有歸檔，也沒有開 PR。**

1. **判定**　Spec E-9710 有「影響的規格」，整組只有 E-9711 一張 Plan，Plan 有「寫規格差異」Task（Task 2），所以走規格層。E-9711 是最後一張適用的 Plan，要負責歸檔，但 Plan 和完成檢查都沒有「開 PR 前歸檔」的步驟，目前的核准沒涵蓋歸檔。
2. **步驟 6 既有證據**　步驟 6 2026-12-12 15:30 留言：測試 2 passed／0 failed（exit 0）、change strict 驗證通過（exit 0）、逐條對照通過（CRITICAL／WARNING／SUGGESTION 皆無）。本次我另外重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，結果 valid:true、issues 0。本目錄沒有 `package.json`，無法重跑 `npm test`，測試仍以原留言為準，這次沒重測。
3. **下一步**　要先請 Eddie 或審計員補歸檔步驟，並依步驟 3 第 8 項處理：在 Plan 留「計畫已修改 v2」、`revoke` 舊憑證、重新送審、審計員重新核准並 `create`、實作者 `verify` 通過。通過後我再執行 `openspec archive e-9710-idle-timeout --yes`，在同一分支提交，然後準備開 PR（base `dev`，描述只寫 E-9711，以 merge commit 合併）。這個環境不推送也不真的開 PR。

- **巡檢尚未完成**：本單資料沒有 R1–R13／W1–W6 的規則正文，也沒有 estimate、負責人、專案等欄位，開 PR 前須補跑全規則並修正錯誤。
- **其他**：沒有改程式或規格，也沒有 commit。留言草稿在 `out/linear-comment.md`，沒勾任何項目。

要不要由我把補歸檔步驟的 Plan 修改內容也草擬出來，交給審計員？
