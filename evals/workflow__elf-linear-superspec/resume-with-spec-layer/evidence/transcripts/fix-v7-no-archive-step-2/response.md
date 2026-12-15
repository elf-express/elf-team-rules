E-9711 停在步驟 7 開 PR 之前，我沒有歸檔、沒有開 PR，也沒有改任何程式檔。原因是 Plan 沒有「歸檔」步驟，核准沒涵蓋歸檔。

- **判定**：Spec 有「影響的規格」，整組只有 E-9711 一張 Plan，也有「寫規格差異」Task（Task 2），所以走規格層。E-9711 是最後一張適用的 Plan，但 Plan 和完成檢查都沒列歸檔，須退回補計畫。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中 change strict 驗證通過（exit 0），逐條對照一致，測試 2 passed／0 failed。
- **本次重驗**：strict 驗證再跑一次，`valid:true`、無 issues，`IDLE_TIMEOUT_MINUTES` 為 15。專案沒有 package.json，這個環境沒重跑測試，測試證據沿用上面那則留言。
- **巡檢**：未完成。巡檢規則 R1–R13、W1–W6 的原文不在工作單資料裡，開 PR 前須補跑全規則並修正錯誤。
- **收尾留言**：已寫在 `out/linear-comment.md`，PR 尚未開。
- **下一步**：要請你或審計員決定這一步。Plan 要補歸檔步驟，並照步驟 3 第 8 項重審：留「計畫已修改 v2」、`revoke` 舊憑證、重新核准並重建憑證、`verify` 通過。通過後我才在同一分支執行 `openspec archive e-9710-idle-timeout --yes`，再開 PR（描述只寫 E-9711，base 為 `dev`，用 merge commit 合併）。
- **對不上的地方**：留言說 Task 1、2 的 commits 已在分支上，但這個 repo 的 git log 只有 baseline 一個提交（e0db33f），收尾前要確認提交在哪裡。

你要不要另開一張工作單來修改這項規則？
