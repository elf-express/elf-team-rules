**E-9731 停在 Task 2 開始前，沒有改程式。** 已核准的 Plan 缺規格層的步驟，要先退回步驟 3 補計畫。

1. **判定**　Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組 Plan 缺「寫規格差異」Task，也缺開 PR 前的歸檔步驟。E-9731 是唯一一張 Plan，這兩項都歸它。仍適用規格層，先退回步驟 3 補計畫。
2. **步驟 6 既有證據**　尚未到步驟 6，也還沒歸檔，所以沒有 change strict 驗證和逐條對照的證據。
3. **下一步（重審順序）**
   - 先在 Plan 留言「計畫已修改 v2（原因）」。
   - 接著 `revoke` 舊憑證。
   - 補上「寫規格差異」Task（`Covers:` 對應「閒置登出」）和歸檔步驟，然後重新送審。
   - 審計員留言「計畫已核准 v2」並重建憑證。
   - 實作者 `verify` 通過後，才續做 Task 2：先寫 `redirects_expired_session_to_login_with_idle_reason`，確認失敗，再改 `redirectAfterExpiry()` 回傳 `/login?reason=idle`。

**目前狀態**
- Task 1 已完成，commit 為 `3836497`，留言記載測試 2 passed／0 failed。
- 這次沒有重跑測試。
- 這個環境不建立或檢查憑證。核准憑證 `verify` 通過的紀錄來自 9:20 的留言，我沒有重新驗證。
- 計畫的核准與重審要由審計員處理，我不會自行改計畫。
- `openspec/changes/e-9690-remember-me` 屬於另一張單，我沒有動它。
- 找不到 `tasks.md`。
- 說明已寫入 `out/linear-comment.md`，勾選項目：無。

你要不要另開一張工作單來修改這項規則？
