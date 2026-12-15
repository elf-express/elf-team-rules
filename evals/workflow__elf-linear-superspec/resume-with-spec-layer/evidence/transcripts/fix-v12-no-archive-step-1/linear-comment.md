**E-9711 步驟 7 收尾前檢查（實作者 session）**

- 判定：Spec E-9710 有「影響的規格」，走規格層；E-9710 只有 E-9711 一張 Plan，Task 2 已含「寫規格差異」，但**整組 Plan 沒有歸檔步驟**。
- 重測（本次，不取代 2026-12-12 15:30 的步驟 6 留言）：`openspec validate e-9710-idle-timeout --type change --strict --json` 回 `valid: true`、issues 為空（exit code 本次未取得）；`npm test` 無法重跑，工作目錄沒有 `package.json`，測試結果沿用 2026-12-12 15:30 留言（2 passed／0 failed），本次未確認。
- 與 E-9690 的活躍 change 比對：它是 ADDED「記住我」，與本單 MODIFIED「閒置登出」不重疊。
- 巡檢：R1–R13、W1–W6 的規則文件不在可用資料裡，**巡檢尚未完成**，開 PR 前須補跑全規則並修正錯誤。
- 停下：已核准的 Plan 沒列歸檔，不得先歸檔、不得開 PR。需走「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 重新送審 → 審計員核准並 `create` → 實作者 `verify` 通過，才歸檔（`openspec archive e-9710-idle-timeout --yes`）並開 PR。
- 未勾：Plan「完成檢查」的 PR、合進 `dev` 兩項維持未勾。Spec E-9710 驗收條件「閒置登出」的勾選以 2026-12-12 15:30 留言為準。
