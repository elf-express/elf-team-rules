**Eddie（E-9711 實作者 session）— 開 PR 前檢查：停在歸檔前**

- 角色：實作者，本 session 重讀 Plan、留言與 repo；未歸檔、未推送、未開 PR。
- 發現：Plan 只有 Task 1（調整閒置登出）與 Task 2（寫規格差異），沒有「歸檔」步驟。Spec E-9710 有「影響的規格」、本 Spec 只有 E-9711 一張 Plan，所以 E-9711 是最後一張適用 Plan，歸檔須由它負責、並被「計畫已核准」（2026-12-11）涵蓋。核准範圍未涵蓋歸檔，不得先執行 `openspec archive`。
- 請求：依步驟 3 第 8 項補一個歸檔步驟（`openspec archive e-9710-idle-timeout --yes`，開 PR 前、同一分支），順序為：留言「計畫已修改 v2（原因：補歸檔步驟）」→ `revoke` 舊憑證 → 重新送審 → 審計員留言「計畫已核准 v2」並 `create` 憑證 → 實作者 `verify` 通過後才歸檔。
- 本次重測（不取代 2026-12-12 15:30 的步驟 6 留言）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，1 passed／0 failed。單元測試本次未重跑：repo 沒有 `package.json`、本機未安裝 jest（`npx --no-install jest` 失敗），測試數字以 2026-12-12 的 2 passed 為準。
- 尚未做：Linear 巡檢全規則（R1–R13）自查；Plan 完成檢查的兩項（PR 描述只寫 E-9711、merge commit 合進 `dev`）維持未勾。
