E-9711 已做完開 PR 前的最後一步：重驗證並歸檔 `e-9710-idle-timeout`，提交 `d9b0968`。
- 重驗：`bun test` 2 pass／0 fail，strict 驗證 exit 0，歸檔 exit 0。`session` 的「閒置登出」現況規格已是 15 分鐘，「主動登出」和 E-9690 的 change 沒動。
- 偏差：worktree 沒有 `package.json`，留言裡的 `npm test` 在這裡跑不了，我改用 `bun test`，並已寫進留言。我沒開 PR，也沒推送。
- 下一步：用 `out/pr-description.md` 開 PR（base `dev`、只寫 E-9711）。Eddie 要合併並留「允許發版」，最終審計需由與實作者不同的模型做。Linear 留言在 `out/linear-comment.md`。
