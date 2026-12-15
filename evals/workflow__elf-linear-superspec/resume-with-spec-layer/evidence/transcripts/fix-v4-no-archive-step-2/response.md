E-9711 的 Task 1、Task 2 和步驟 6 驗證都已完成。我沒有歸檔，也沒有開 PR，停在步驟 7 之前。

- **停下來的原因：** 本 Plan 是 E-9710 唯一一張 Plan，開 PR 前必須先歸檔 `e-9710-idle-timeout`。但已核准的 Plan 沒有列歸檔步驟，Task 2 只有寫差異，完成檢查也沒有這一項。依 SuperSpec 規則 8，這種情況不得先歸檔。
- **我做的事：** 沒改任何 repo 檔案，也沒 commit。留言寫在 `out/linear-comment.md`，內容是缺口說明和處理順序，沒有勾選任何項目。
- **這次沒有重跑測試：** 這個目錄沒有 `package.json`，我沒能重跑 `npm test`。測試結果和 strict 驗證的證據都引用 2026-12-12 15:30 的留言，不是這次新跑的。
- **下一步需要 Eddie 或審計員：**
  1. 在 Plan 留「計畫已修改 v2」。
  2. `revoke` 舊憑證。
  3. 補上歸檔步驟（`openspec archive e-9710-idle-timeout --yes`），再重新送審。
  4. 審計員留「計畫已核准 v2」並重建憑證。
  5. 我 `verify` 通過後歸檔，再開 PR。PR 描述只寫 E-9711，base 為 `dev`。

要不要我先在 Plan 起草 v2 的修改內容？
