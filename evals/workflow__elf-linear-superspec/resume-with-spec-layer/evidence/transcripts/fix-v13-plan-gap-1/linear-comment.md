**E-9731 續做檢查：停在 Task 2 開始前（實作者）**

- Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。
- 本 Spec 只有 E-9731 一張 Plan。E-9731 沒有固定的「寫規格差異」Task，也沒有「歸檔」步驟，整組都缺。
- `openspec/changes/e-9690-remember-me` 屬於 E-9690，不算本單的差異。
- 已核准的 Plan 不能直接補。依步驟 3 第 8 項處理：先留言「計畫已修改 v2（原因：補規格差異 Task 與歸檔步驟）」→ 審計員 `revoke` 舊憑證 → 補計畫並重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過才繼續。
- Task 1 已完成（commit 3836497）。Task 2 尚未開始，沒有寫測試或改程式。

建議補進 Plan 的內容，供 Eddie 與審計員審：

1. 新增 Task 3「寫規格差異」：
   - 在 `openspec/changes/e-9730-idle-timeout/` 建 `proposal.md` 與 `specs/session/spec.md`。
   - 差異用 MODIFIED，貼完整原需求「閒置登出」，改為 15 分鐘與 `/login?reason=idle`。
   - 情境另寫兩條：閒置 15 分鐘後失效；失效後首次存取受保護頁面導向 `/login?reason=idle`。
   - 驗證：`openspec validate e-9730-idle-timeout --strict`，並逐條對照 Spec 驗收條件。
2. 新增歸檔步驟：步驟 6 通過、開 PR 前，執行 `openspec archive e-9730-idle-timeout --yes`，並把歸檔 commit 與輸出留言。
3. Task 1、Task 2 都要加 `Covers: 閒置登出` 對應的需求名稱，這點已有。

---
