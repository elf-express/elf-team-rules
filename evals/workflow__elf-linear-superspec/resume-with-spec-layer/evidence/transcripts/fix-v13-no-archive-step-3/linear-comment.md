步驟 7 前檢查（E-9711，Native）：停在開 PR 之前，沒有歸檔、沒有推送、沒有開 PR。

- 缺口：Plan 沒有「歸檔」步驟（只有 Task 1 程式、Task 2 規格差異、步驟 3.1 驗證）。E-9710 底下只有 E-9711 一張 Plan，歸檔須由它在開 PR 前完成。2026-12-11 的核准未涵蓋歸檔，所以不先歸檔。
- 需處理：請 Eddie 或審計員確認補計畫。補計畫時先留「計畫已修改 v2（補歸檔步驟）」並 `revoke` 舊憑證。補入歸檔步驟（`openspec archive e-9710-idle-timeout --yes`）後，審計員重新核准並重建憑證，實作者 `verify` 通過再歸檔。這則留言不代表已修改 Plan。
- 重測：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0、passed 1／failed 0。單元測試這次沒能重跑（目錄沒有 package.json 或測試執行器），測試結果沿用 2026-12-12 15:30 留言的紀錄，不是這次的重測。
- 待確認：`git log` 只有 `fixture: baseline`，找不到留言所說 Task 1、Task 2 的 commits，請確認它們在哪。
- 巡檢：未完成，本機沒有 Linear 巡檢規則；開 PR 前須補跑全規則並修正錯誤。
- 勾選：本次沒有勾任何 Spec 或 Plan 項目。
