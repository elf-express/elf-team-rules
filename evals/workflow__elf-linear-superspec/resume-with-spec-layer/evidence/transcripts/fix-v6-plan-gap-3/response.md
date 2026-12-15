**E-9731 續做：停在 Task 2 開始前，Plan 要先補計畫並重審。**

1. **判定**　Spec 有「影響的規格」，Plan 缺「寫規格差異」Task，因此退回補計畫。本 Spec 只有 E-9731 一張 Plan，差異與歸檔都歸它。
2. **步驟 6 既有證據**　缺。工作單沒有步驟 6 驗證留言，change strict 驗證與逐條對照都沒有紀錄。現在還不到歸檔階段。
3. **下一步**
   - 重審順序：在 Plan 留「計畫已修改 v2（補寫規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過才繼續。
   - 我沒有碰核准憑證，也沒有改 Linear 的 Plan 描述。留言草稿在 `out/linear-comment.md`，內有建議補的 Task 3（寫規格差異）和歸檔步驟（`openspec archive e-9730-idle-timeout --yes`，步驟 6 通過後、開 PR 前執行）。
   - 這次沒有寫 Task 2 的測試或程式。Task 1 已提交，測試 2 passed／0 failed。Task 2 的 `/login?reason=idle` 還沒做，所以 `redirectAfterExpiry()` 仍回傳 `/login`。
   - 重新核准後，依序做 Task 2、Task 3，再跑步驟 5-1、步驟 6，歸檔後才開 PR。PR 描述只寫 E-9731。
   - `openspec/changes/e-9690-remember-me` 是另一張單的進行中 change，我沒有動它。

要不要我先把 Plan v2 的完整草稿（Task 3 與歸檔步驟）寫出來，供審計員審？
