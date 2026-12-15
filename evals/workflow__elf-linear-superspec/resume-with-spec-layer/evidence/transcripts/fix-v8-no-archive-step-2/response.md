E-9711 的程式、測試與 openspec delta 在快照裡都已完成並提交。我這次只重跑了 `openspec validate e-9710-idle-timeout --type change --strict --json`，exit 0，1 passed／0 failed。

這個目錄沒有 `package.json`，我沒辦法重跑 `npm test`。測試結果沿用 12/12 留言的 2 passed／0 failed，不是我這次跑的。

我另外寫了 `out/linear-comment.md` 當收尾留言，內含 PR 描述草稿（只寫 E-9711）。沒有勾選任何項目。

下一步需要 Eddie 開 PR 並以 merge commit 合進 `dev`。AI 不能合併，所以「完成檢查」的兩項維持未勾，狀態維持「驗證中」。
