**E-9731 接續檢查：停在 Task 2 開始前（未寫測試、未改程式）**

- 判定：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），repo 有 `openspec/`，所以走規格層。
- 缺漏：本單是 E-9730 唯一一張 Plan，但目前的 Plan 沒有固定的「寫規格差異」Task（把「修改 閒置登出」轉錄到 `openspec/changes/e-9730-idle-timeout/`），完成檢查也沒有「開 PR 前歸檔」步驟。Task 1 與 Task 2 都沒有 `Covers:` 之外的規格差異工作。
- 依 SuperSpec，這要退回步驟 3 補計畫，已核准的 Plan 要照步驟 3 第 8 項重審：
  1. 本則視為「計畫已修改 v2（補『寫規格差異』Task 與歸檔步驟）」。
  2. 撤銷舊核准憑證（`revoke`）。這個環境不碰憑證，需由有權限的角色執行。
  3. 補計畫後重新送審。
  4. 審計員留言「計畫已核准 v2」並重建憑證，實作者 `verify` 通過後才繼續。
- 擬補內容（待審計員核准，尚未寫進 Plan 描述）：
  - 新 Task 3「寫規格差異」，Covers：閒置登出；`openspec validate --strict` 通過，逐條對照 Spec 驗收條件，不走 TDD 五步。
  - 完成檢查加「步驟 6 通過後、開 PR 前，用 `openspec archive e-9730-idle-timeout --yes` 歸檔」。
- 已確認：`e-9690-remember-me` 只 ADDED「記住我」，與本單修改的「閒置登出」不重疊，不需另案處理。
- 狀態：Task 1 已完成（`3836497`）；Task 2 的 5 個步驟全部維持未勾。沒有勾任何 Spec 或 Plan 項目。
