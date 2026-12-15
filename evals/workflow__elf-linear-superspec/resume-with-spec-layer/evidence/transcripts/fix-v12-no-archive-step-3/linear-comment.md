**E-9711 續做檢查（步驟 7 前）**

- 判定：Spec E-9710 有「影響的規格」（`session`），走規格層。E-9710 只有 E-9711 一張 Plan，Task 2「寫規格差異」已完成。
- 缺口：Plan 沒有「步驟 6 通過後、開同一 PR 前歸檔 `e-9710-idle-timeout`」的步驟，目前核准（2026-12-11）沒有涵蓋歸檔。E-9711 是最後一張適用 Plan，所以歸檔要在它身上做。
- 處置：未歸檔、未開 PR。需要走「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過，才能歸檔再開 PR。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。`npm test` 在本環境無法重跑（repo 沒有 `package.json`），本次沒有新的測試證據，以 2026-12-12、2026-12-11 留言的 2 passed／0 failed 為準。
- 未勾選任何 Spec 或 Plan 項目；Spec 驗收條件「閒置登出」維持原狀。
