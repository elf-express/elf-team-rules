步驟 7 續做檢查（E-9711）：

- 判定：Spec E-9710 有「影響的規格」，走規格層；E-9711 是本 Spec 唯一一張 Plan，有「寫規格差異」Task（Task 2），但**缺歸檔步驟**（歸檔須在開 PR 前，於同一分支以 `openspec archive e-9710-idle-timeout --yes` 執行）。
- 因目前核准不涵蓋歸檔，停在開 PR 前，未歸檔、未開 PR。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` valid、exit 0。`npm test` 未重跑（工作目錄沒有 package.json）；測試證據仍為 2026-12-12 15:30 留言。
- 巡檢：未完成（讀不到 Linear 全規則；Spec 快照驗收條件仍 `[ ]`，與 12-12 留言「已勾」不一致，待查）。
- 請審計員處理：補歸檔步驟後，依「計畫已修改 v2」→ `revoke` → 重新送審 → 「計畫已核准 v2」→ 重建憑證 → 實作者 `verify` 的順序進行。
