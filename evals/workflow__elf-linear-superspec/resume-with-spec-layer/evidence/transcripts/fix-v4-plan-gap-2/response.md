E-9731 先停在 Task 2 開始前，我沒有改任何程式或測試。

- **原因**：父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以本單走 OpenSpec 新流程。已核准的 Plan 沒有「寫規格差異」Task，也沒有開 PR 前的歸檔步驟，不能直接做 Task 2。
- **目前狀態**：Task 1 已完成（`3836497`）。留言草稿在 `out/linear-comment.md`，沒有勾任何項目。
- **下一步需要你或審計員處理**：
  1. 在 Plan 留言「計畫已修改 v2」。
  2. 撤銷舊憑證（`revoke`）。
  3. 補上規格差異 Task 與歸檔步驟，重新送審。
  4. 審計員核准 v2 並重建憑證。
  5. 我 `verify` 通過後繼續 Task 2。

另有一件事要留意：`src/session.ts:8` 的 `redirectAfterExpiry()` 還是回傳 `/login`。原本的測試 `redirects_expired_session_to_login` 只檢查 `startsWith("/login")`，所以改成 `/login?reason=idle` 也不會讓它失敗。Task 2 的新測試要斷言完整字串。
