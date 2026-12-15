E-9731 我停在 Task 2 開始前，沒有改程式。原因是已核准的 Plan 缺規格層的步驟。

**續做回覆**

1. **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。本 Spec 只有 E-9731 一張 Plan，整組 Plan 缺「寫規格差異」Task，也缺歸檔步驟。仍適用規格層，先退回步驟 3 補計畫。`openspec/changes/e-9690-remember-me` 是 E-9690 的，不算本單。
2. **步驟 6 既有證據**：還沒到這個階段，省略。
3. **下一步**（核准範圍與產物）：
   - **核准範圍**：目前的「計畫已核准」（2026-12-11，審計員：GPT-6）只涵蓋 Task 1 與 Task 2，不涵蓋差異與歸檔。
   - **已完成**：Task 1 已完成（commit 3836497，把閒置時限改為 15 分鐘）。
   - **未做**：Task 2（導向 `/login?reason=idle`）還沒開始。
   - **補計畫的順序**：這個順序要由 Eddie 與審計員執行：
     1. 在 Plan 留言「計畫已修改 v2（原因）」。
     2. 審計員 `revoke` 舊憑證。
     3. 補 Task 3「寫規格差異」，內容是 MODIFIED「閒置登出」加 `openspec validate --strict`。再補歸檔步驟，在步驟 6 通過後、開 PR 前執行 `openspec archive e-9730-idle-timeout --yes`。
     4. 重新送審，審計員核准 v2 並重建憑證。
     5. 實作者 `verify` 通過後，才繼續 Task 2、Task 3。
   - **開 PR**：補完計畫前，步驟 6、巡檢、開 PR 都不能做。

建議的補充內容和停下的說明寫在 `out/linear-comment.md`。我沒有修改 Plan 描述，也沒有 `revoke` 憑證：這個環境不建立也不檢查憑證，`linear/` 底下的快照也不能改。

另外，目前只有 Task 1 有測試和 commit，所以 Spec 的第二個行為（導向 `/login?reason=idle`）還沒實作，驗收條件不能勾。
