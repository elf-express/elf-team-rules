E-9731 做到 Task 1 完成，Task 2 還沒動。我在開工前停下來了。

**原因：** Spec E-9730 有「影響的規格」一節，repo 也有 `openspec/`，所以這張單走規格層。但已核准的 Plan 只有 Task 1、2，沒有「寫規格差異」Task，也沒有歸檔步驟。E-9731 是唯一一張 Plan，歸檔得由它在開 PR 前做。依 SuperSpec 的規則，缺漏時要退回步驟 3 補計畫，不能先寫測試或改程式。

**程式與測試：** 沒有任何變更，也沒跑測試。

**需要你處理：**
1. 在 Plan 補一個「寫規格差異」Task 和歸檔步驟。建議內容在 `out/linear-comment.md`，我沒辦法直接改 Linear 的 Plan。
2. 留言「計畫已修改 v2」，然後 `revoke` 舊憑證，由審計員重新核准並重建憑證。
3. 實作者 `verify` 通過後，我就接著做 Task 2（`redirectAfterExpiry()` 改回傳 `/login?reason=idle`）。

我沒有改 `linear/` 底下的快照，也沒有 commit 或推送。
