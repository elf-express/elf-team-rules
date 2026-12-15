**E-9731 先停在 Task 2 開始前，沒有改程式。**

1. **判定**　Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但整組 Plan 只有 E-9731 一張，缺「寫規格差異」Task 和歸檔步驟，因此退回步驟 3 補計畫，不能直接做 Task 2。E-9731 是唯一一張 Plan，差異和歸檔都該由它負責。
2. **進度**　Task 1 已完成。程式提交是 `3836497`，留言記錄測試 2 passed／0 failed。Task 2 還沒開始。步驟 6 還沒到，所以沒有 change strict 驗證和逐條對照的證據。
3. **下一步**　已核准的 Plan 要補 Task，必須走重審：
   - 在 Plan 留「計畫已修改 v2」，我已寫好，在 `out/linear-comment.md`。
   - 由實作者 `revoke` 舊憑證。這個環境不建立也不檢查憑證，所以我沒有做。
   - 補計畫後重新送審。
   - 審計員留「計畫已核准 v2」並重建憑證。
   - 實作者 `verify` 通過後，才繼續 Task 2、差異 Task 和歸檔。

   留言裡有建議補入的內容：`e-9730-idle-timeout` change 用 MODIFIED 貼完整原需求，跑 strict，並在開 PR 前用 `openspec archive --yes` 歸檔。

需要你決定：是否同意照上面補計畫並重新送審。我沒有改 `linear/` 快照，也沒有動 `e-9690-remember-me` 的 change。
