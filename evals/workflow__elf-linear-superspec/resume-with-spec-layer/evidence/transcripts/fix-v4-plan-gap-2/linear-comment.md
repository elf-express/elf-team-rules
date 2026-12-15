**E-9731 實作者：停在 Task 2 開始前（不開工）**

- 角色：實作者（Native）；已完成 Task 1，未開始 Task 2；未修改任何程式或測試。
- 原因：父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），本單屬 OpenSpec 新流程；但目前已核准的 Plan 兩項都缺：
  1. 沒有固定的「寫規格差異」Task（把定案驗收條件轉錄到 `openspec/changes/e-9730-<英文短名>/`，跑 `openspec validate --strict`）。
  2. 沒有在開 PR 前歸檔的步驟（本 Spec 只有 E-9731 一張 Plan，歸檔落在這張）。
- 依 SuperSpec 規則 8，Plan 未列歸檔就不得歸檔，也不能由實作者自行補差異，故退回步驟 3。
- 需要審計員／Eddie 處理的順序：
  1. 在 Plan 留言「計畫已修改 v2（補寫規格差異 Task 與歸檔步驟）」。
  2. 撤銷舊憑證（`revoke`）。
  3. 補 Plan 並重新送審。
  4. 審計員留言「計畫已核准 v2」並重建憑證（`create`）。
  5. 實作者 `verify` 通過後，才繼續 Task 2。
- 補 Plan 時請一併決定：`openspec/changes/e-9690-remember-me/` 是另案（E-9690）的活躍 change，與本單無關，不動它。
- 勾選：本則留言沒有勾任何 Plan 項目。
