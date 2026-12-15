E-9731 停在 Task 2 開始前：計畫缺規格層 Task，未改程式、未寫測試、未 commit。

1. **判定**　Spec 有「影響的規格」，所以走規格層。整組 Plan（只有 E-9731）缺「寫規格差異」Task，也缺歸檔步驟（Spec 指定由 E-9731 在開 PR 前歸檔）。仍適用規格層，先退回步驟 3 補計畫。
2. **步驟 6 既有證據**　未到此階段，省略。
3. **下一步**
   - 現況：Task 1 已完成（commit `3836497`，測試 2 passed／0 failed）。Plan 已核准（2026-12-11，審計員 GPT-6），執行方式 Native。
   - 需要你處理：補計畫會讓已核准的 Plan 失效，順序是：在 Plan 留「計畫已修改 v2（原因）」→ 撤銷舊憑證（`revoke`）→ 補寫差異 Task 與歸檔步驟並重新送審 → 審計員重新核准、重建憑證 → 實作者 `verify` 通過。我不能自行建立或恢復憑證。
   - 通過後才做 Task 2（`/login?reason=idle`）。目前 `redirectAfterExpiry()` 仍回傳 `/login`。
   - 另外：`openspec/changes/e-9690-remember-me` 是別張單的 change，與本單無關，我沒有動它。

留言草稿在 `out/linear-comment.md`，沒有勾任何 Spec 或 Plan 項目。
