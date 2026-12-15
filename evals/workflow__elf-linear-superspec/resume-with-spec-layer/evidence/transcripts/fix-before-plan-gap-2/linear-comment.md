**E-9731 暫停：Plan 缺「寫規格差異」Task，需退回步驟 3（實作者，Native）**

現況：Task 1 已完成（commit 3836497）。開始 Task 2 前依 SuperSpec 判定規格層，發現計畫有缺漏，未動任何程式。

- repo 根目錄有 `openspec/`；父 Spec E-9730 已定案且有「影響的規格」一節（`session`：修改 閒置登出）→ 屬新流程，不能當舊單。
- Plan E-9731 只有 Task 1、Task 2，沒有固定的「寫規格差異」Task，也沒有歸檔步驟。單一 Plan 的 Spec，歸檔須由本 Plan 在開 PR 前完成。
- 現況 `openspec/specs/session/spec.md` 仍寫 30 分鐘、導向「登入頁」。沒有差異 Task，PR 合進 `dev` 後規格與行為會不一致。

依 SuperSpec 判定第 3 項與步驟 3 第 8 項：Plan 已核准時，要留「計畫已修改 v2」、`revoke` 舊憑證、重新送審。Plan 描述在核准後不能由實作者改，所以我沒有改，也沒有寫 `openspec/`、沒有 Task 2 的程式。這個環境不能建立或檢查憑證，所以 `revoke` 沒有執行。

**建議 v2 修改（請審計員／Eddie 決定）：**
1. 保留 Task 1、Task 2 不動。
2. 新增 Task 3「寫規格差異」，`Covers:` 閒置登出：
   - 建 `openspec/changes/e-9730-idle-timeout/`，只含 `proposal.md`（連 Spec E-9730、Plan E-9731）與 `specs/session/spec.md`。
   - 用 MODIFIED，貼完整原需求「閒置登出」再改：30 → 15 分鐘；第二個情境導向 `/login?reason=idle`。只轉錄 Spec 已定案的條件，不加新決定。
   - 驗證：`openspec validate e-9730-idle-timeout --strict`，並逐條對照 Spec 的驗收情境與 Task 1／2 的測試。
3. 歸檔步驟：Task 1–3 完成、步驟 6 驗證通過後、開 PR 前，執行 `openspec archive e-9730-idle-timeout --yes`，同一分支提交，留言歸檔輸出。
4. 「完成檢查」加一項：規格已歸檔。
5. 不動 `openspec/changes/e-9690-remember-me/`：那是 E-9690 的 change，不屬本單，也不隨本單歸檔。

**勾選：** 本則沒有勾任何 Spec／Plan 項目。Plan 的 Task 2 與完成檢查維持未勾；Spec 驗收條件尚無證據，維持未勾。

**下一步：** 審計員核准 v2 並重建憑證、實作者 `verify` 通過後，從 Task 2 續做，再做 Task 3。
