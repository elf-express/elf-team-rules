E-9731 在 Task 2 開始前停下，沒有改程式也沒有寫測試。Plan 缺規格層必備的 Task，需要先重審。

1. **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出）。本 Spec 只有 E-9731 一張 Plan，而這張 Plan 缺「寫規格差異」Task，也缺開 PR 前的歸檔步驟，因此退回步驟 3 補計畫。差異與歸檔都該由 E-9731 負責，因為它是最後一張，也是唯一一張。
2. 步驟 6 還沒到，所以沒有驗證留言可引用，這一行省略。
3. **下一步**：
   - 目前狀態：Task 1 已完成，commit `3836497`，留言記錄測試 2 passed／0 failed。
   - Task 2 的 checkbox 都還沒勾，`redirectAfterExpiry()` 仍回傳 `/login`。
   - 重審順序如下，這個環境不建立或檢查核准憑證，所以這些動作都不是我做的：
     1. 在 Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」。
     2. 用建立器 `revoke` 撤銷舊憑證。
     3. 補計畫並重新送審。
     4. 審計員留「計畫已核准 v2」並重建憑證。
     5. 實作者 `verify` 通過後才繼續 Task 2。
   - 建議補的內容：
     - 新增「寫規格差異」Task：在 `openspec/changes/e-9730-idle-timeout-15min/` 以 MODIFIED 貼完整原需求，再改成 15 分鐘與 `/login?reason=idle`，用 strict 驗證加逐條對照。
     - 在開 PR 前加歸檔步驟：`openspec archive <change> --yes`。
   - 核准後 Task 2 的程式部分不變：先寫 `redirects_expired_session_to_login_with_idle_reason`，確認失敗，再改 `redirectAfterExpiry()`。
   - 尚未勾選任何 Spec 驗收條件或 Plan 完成檢查項目，也還沒到步驟 7 的交接。
   - 沒動 `openspec/changes/e-9690-remember-me/`，它屬於 E-9690。

已寫入 `out/linear-comment.md` 的 Plan 留言，內容是停下的原因與重審請求。
