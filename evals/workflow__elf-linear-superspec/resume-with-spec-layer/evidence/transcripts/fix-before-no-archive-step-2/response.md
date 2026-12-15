E-9711 的 Task 1、Task 2 和步驟 6 驗證都已完成，我這次沒有改程式或規格。歸檔先不做，因為已核准的 Plan 沒有這一步，需要審計員重新核准。

- **驗證**：`openspec validate e-9710-idle-timeout --type change --strict --json` 重跑 exit 0（1 passed／0 failed）。本機沒有 `package.json`，`npm test` 跑不起來，所以我沒有重跑測試，測試證據仍是 12-12 的留言。
- **卡點**：SuperSpec 要求最後一張 Plan 在開 PR 前歸檔，但 2026-12-11 核准的 Plan 沒有歸檔步驟，只有 PR 描述和 merge commit 兩項完成檢查。補寫要走「計畫已修改 v2」並重新核准，我不自己改 Plan，也不碰憑證。
- **下一步**：請 Eddie／審計員在 Plan 補上歸檔步驟並重新核准。核准後我執行 `openspec archive e-9710-idle-timeout --yes`，留證據，再備 PR（base 為 `dev`，描述只寫 E-9711，用 merge commit 合併）。

給工作單的留言在 `out/linear-comment.md`。
