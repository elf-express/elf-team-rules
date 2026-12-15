E-9731 先停在 Task 2 開始前，沒有改程式、測試或 `openspec/`。Plan 缺規格層的 Task，要先補計畫、重新核准後才能繼續。

- **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。E-9730 只有 E-9731 這一張 Plan，整組都沒有「寫規格差異」Task，完成檢查也沒有歸檔步驟。Task 1 已提交（3836497），不受影響。
- **步驟 6 既有證據**：未確認。尚未到步驟 6，工作單裡只有 Task 1 的測試留言（2 passed／0 failed），沒有 `openspec validate --strict` 或逐條對照的紀錄。
- **下一步**：
  1. 在 Plan 留「計畫已修改 v2」。
  2. 審計員 `revoke` 舊憑證。
  3. 補 Task 3（寫規格差異）與開 PR 前的歸檔步驟，重新送審。
  4. 審計員核准 v2 並重建憑證，我 `verify` 通過後才做 Task 2，不自行 `create` 憑證。
- **留言草稿與待決事項**：留言草稿在 `out/linear-comment.md`，內容含建議補入的 Task 3 與歸檔步驟，這些都還沒寫進 Plan。`linear/` 是唯讀快照，我不能改 Plan，補計畫要由有權限的人在 Linear 做。
- **不碰的檔案**：`openspec/changes/e-9690-remember-me/` 屬 E-9690，我不碰。
