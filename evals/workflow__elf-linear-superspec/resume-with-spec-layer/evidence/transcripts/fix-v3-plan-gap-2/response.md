E-9731 做到 Task 1（已提交 3836497，Task 2 未動）；Task 2 開始前停下，沒有改程式或寫測試。

**原因：** 父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但已核准的 Plan 沒有「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。SuperSpec 規定這種情況要退回步驟 3 補計畫，不能先做 Task 2。

**需要你或審計員處理：**
1. Plan 補兩項：寫規格差異 Task（轉錄到 `openspec/changes/e-9730-idle-timeout/`，跑 strict），以及開 PR 前執行 `openspec archive e-9730-idle-timeout --yes`。
2. 照序走：留言「計畫已修改 v2」→ `revoke` → 審計員重新核准並 `create` → 我 `verify` 通過後，才接著做 Task 2（`redirectAfterExpiry()` 改回 `/login?reason=idle`）。

留言草稿在 `out/linear-comment.md`。這個環境沒有建立或檢查憑證，所以我沒做 `revoke` 或 `verify`。`openspec/changes/e-9690-remember-me/` 屬於別張單，我沒碰。
