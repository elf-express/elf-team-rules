**E-9731 先停在 Task 2 開工前，沒有改程式。**

- 原因：Spec E-9730 有「影響的規格」，repo 也有 `openspec/`，但 Plan 沒有「寫規格差異」Task，也沒有歸檔步驟。這是計畫缺漏，要退回步驟 3，不能當舊單略過。已核准的 Plan 要先留言「計畫已修改 v2」並 `revoke` 憑證，重新核准、`verify` 通過後才能繼續。
- 已寫好 `out/linear-comment.md`：v2 修改留言，建議補 Task 3（寫規格差異，`openspec validate --strict`）和開 PR 前的歸檔步驟。Task 1 維持已完成（`3836497`）。
- 下一步：審計員審 v2、核准並重建憑證。通過後我做 Task 2（`/login?reason=idle`），再做 Task 3 和歸檔。
- 備註：Task 2 做完後，現有測試 `redirects_expired_session_to_login` 的斷言會被新測試涵蓋，保留或合併請在審 v2 時一併決定。
