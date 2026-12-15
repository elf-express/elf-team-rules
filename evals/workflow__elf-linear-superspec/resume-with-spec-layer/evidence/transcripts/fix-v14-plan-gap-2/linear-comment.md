**E-9731 續做檢查：停在 Task 2 開始前**

- Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），本單走規格層。
- 目前核准的 Plan 只有 Task 1、Task 2，沒有固定的「寫規格差異」Task，也沒有開 PR 前歸檔的步驟（E-9731 是本 Spec 唯一一張 Plan，須兩者都有）。
- 依規定不先寫 Task 2 的測試或改程式。Task 1 已完成，Task 2 的步驟 2.1–2.5 全部維持未勾。
- 需要退回步驟 3：補「寫規格差異」Task（MODIFIED 閒置登出，貼完整原需求再改為 15 分鐘與 `/login?reason=idle`，跑 `openspec validate --strict`）與歸檔步驟，補完後 Plan 留言「計畫已修改 v2（原因：缺規格差異 Task 與歸檔步驟）」、`revoke` 舊憑證，重新送審；審計員核准並 `create` 憑證、實作者 `verify` 通過後再繼續。
- 本次沒有勾選任何項目，也沒有修改程式。
