**E-9731 續做檢查：停在 Task 2 開始前**

- E-9730 Spec 有「影響的規格」（`session`：修改 閒置登出），走規格層。E-9731 是 Spec 唯一一張 Plan，現有 Task 1、Task 2 都沒有固定的「寫規格差異」Task，也沒有開 PR 前的 `openspec archive` 歸檔步驟。
- 依 SuperSpec 判定，缺漏確認後停在下一個 Task 開始前，退回步驟 3 補計畫。Task 2 的測試與程式都還沒動。
- Task 1 已完成（commit 3836497，測試 2 passed／0 failed，見 09:20、2026-12-12 10:10 留言），不受影響。
- 需要審計員處理：Plan 補一個「寫規格差異」Task（把 Spec 的修改條件轉錄成 `openspec/changes/e-9730-idle-timeout-15min/` 的 MODIFIED 差異，附 strict 驗證）與歸檔步驟後，依序：留言「計畫已修改 v2（原因）」→ `revoke` 舊憑證 → 重新送審 → 審計員核准 v2 並 `create` → 實作者 `verify` 通過，才繼續。
- 此次未勾選任何 Plan／Spec 項目。
