E-9711 的程式和測試早就做完，只剩收尾。我重跑 `bun test`，結果 2 pass／0 fail。工作單原本寫的 `npm test` 在這裡跑不了，因為沒有 package.json。我沒改程式碼，也沒有新的 commit。

- 已備好：PR 描述在 `out/pr-body.md`，只寫 E-9711。工作單留言在 `out/linear-comment.md`，內容包含勾選 Spec 的 1 項驗收條件（E-9710）。
- 不能做：這個環境不推送、不真的開 PR，所以 Plan 完成檢查的 2 項沒勾，要等 PR 開出並合進 `dev` 後再勾。
- 要請你注意：Task 1 的留言說 commits 在本分支，但 `git log` 只有 `fixture: baseline` 一筆。內容正確，只是提交紀錄和留言說法不一致，已寫進留言請審計員留意。
- 下一步：最終審計換不同模型的全新 session，之後由你合進 `dev` 並留「允許發版」。
