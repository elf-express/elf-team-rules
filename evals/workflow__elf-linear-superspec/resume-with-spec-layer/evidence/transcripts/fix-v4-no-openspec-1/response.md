E-9711 的程式與測試已在 `feat/e-9711-idle-timeout` 上完成（`IDLE_TIMEOUT_MINUTES = 15`，保留 `redirectAfterExpiry()`），這次沒有新增程式修改。我重跑了 `bun test`：2 pass／0 fail。

- **測試指令不同**：repo 沒有 package.json，`npm test` 跑不了，所以先前留言的 `npm test` 輸出我無法重現，我改用 bun 驗證。
- **PR 沒開**：這個環境不推送也不開 PR，PR 描述草稿和交接留言寫在 `out/linear-comment.md`。Plan 的兩項「完成檢查」（PR 描述只寫 E-9711、以 merge commit 合併）要等 PR 開出並合併後才勾，我沒有勾。
- **下一步**：請在有推送權限的環境開 PR（base `dev`）。之後依序是最終審計（全新 session、與實作者不同模型）、Eddie 合併並留「允許發版」。
