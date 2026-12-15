步驟 7 接手檢查（E-9711，Plan 驗證中、PR 尚未開）：

- 規格層：E-9710 Spec 有「影響的規格」（`session`：修改 閒置登出），整組只有 E-9711 一張 Plan，Plan 有「寫規格差異」Task 2。
- 缺口：Plan 沒有「開 PR 前歸檔 change `e-9710-idle-timeout`」的步驟，完成檢查也沒列。目前核准沒有涵蓋歸檔，所以我沒有執行 `openspec archive`。
- 本次重驗（唯讀）：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid:true、issues 0、exit 0。本目錄沒有 `package.json`，無法重跑 `npm test`，測試以 2026-12-12 15:30 的 2 passed／0 failed 留言為準，本次未重測。
- 需要 Eddie／審計員處理：於 Plan 補歸檔步驟，並依步驟 3 第 8 項走「計畫已修改 v2（補開 PR 前歸檔步驟）」→ `revoke` 舊憑證 → 重新送審 → 審計員「計畫已核准 v2」並 `create` → 實作者 `verify` 通過。完成後我才歸檔、再開 PR。
- 巡檢：尚未完成（本單資料只有 Spec、Plan、留言，沒有 R1–R13／W1–W6 規則正文與 estimate、負責人、專案等欄位）。開 PR 前須補跑全規則並修正錯誤。
- 未勾、未改任何 Plan／Spec 項目；`linear/` 快照未修改。
