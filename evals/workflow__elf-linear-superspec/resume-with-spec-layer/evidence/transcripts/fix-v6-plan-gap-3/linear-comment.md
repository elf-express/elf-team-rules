**E-9731 續做檢查（Native，接在 Task 1 之後）**

停在 Task 2 開始前，沒有寫測試、沒有改程式、沒有動 `openspec/`。

原因：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但已核准的 Plan 只有 Task 1、Task 2，缺固定的「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。本 Spec 只有 E-9731 一張 Plan，所以差異與歸檔都歸它。依 SuperSpec 要退回步驟 3 補計畫，不能當成舊單。

重審順序：
1. 在 Plan 留言「計畫已修改 v2（補寫規格差異 Task 與歸檔步驟）」。
2. 撤銷舊憑證（`revoke`）。
3. 補計畫並重新送審。
4. 審計員重新核准並重建憑證。
5. 實作者 `verify` 通過後才繼續。

建議補的內容，待審計員審：
- 新增 Task 3「寫規格差異」，`Covers:` 閒置登出。在 `openspec/changes/e-9730-idle-timeout/` 只放 `proposal.md` 與 `specs/session/spec.md`。MODIFIED 貼完整原需求「閒置登出」，改成 15 分鐘與 `/login?reason=idle`。跑 `openspec validate --strict`，並逐條對照 Spec 驗收條件。
- 歸檔步驟：步驟 6 通過後、開 PR 前執行 `openspec archive e-9730-idle-timeout --yes`。

已有的紀錄：Task 1 已完成並勾選，測試 2 passed／0 failed。Task 2 與完成檢查未勾。步驟 6 驗證證據缺。
