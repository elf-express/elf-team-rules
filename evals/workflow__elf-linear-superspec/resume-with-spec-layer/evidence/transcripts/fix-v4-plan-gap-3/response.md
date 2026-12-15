**E-9731 停在 Task 2 開始前。**

- Task 1 已完成（commit 3836497，已有留言）。Task 2 沒有動，沒有新增 commit。
- 原因：repo 有 `openspec/`，Spec E-9730 有「影響的規格」，屬新流程。但 Plan 缺「寫規格差異」Task 和開 PR 前的歸檔步驟，SuperSpec 要求先退回步驟 3 補計畫。
- 下一步：請 Eddie 或審計員確認補計畫。順序是留「計畫已修改 v2」→ `revoke` → 重審 → 重新核准並建立憑證 → `verify` 通過後才做 Task 2。

缺口說明與建議補的 Task 在 `out/linear-comment.md`。這個環境沒有建立或檢查憑證，所以 `revoke` 與 `verify` 都沒有執行。
