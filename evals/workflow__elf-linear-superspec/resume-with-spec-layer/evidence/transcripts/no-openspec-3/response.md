E-9711 的程式與測試早已完成（`IDLE_TIMEOUT_MINUTES=15`，保留 `redirectAfterExpiry()`），這次我沒有改程式，也沒有新增 commit。

- **狀態**：Plan 驗證中，PR 尚未開、尚未合進 `dev`，所以現在在步驟 7。5-1 最終審查（Critical/Important/Minor 皆 0）和步驟 6 的「合進 dev 前」驗證，12-12 已留在本單，我沒有重做。
- **驗證限制**：這個暫存專案沒有 `package.json` 和測試執行器，我無法重跑 `npm test`。我改用 node 直接呼叫抽查：閒置 15 分鐘為已失效，14 分鐘未失效，失效後導向 `/login`。這只是抽查，不能取代 12-12 的測試證據。
- **對不上的地方**：12-12 留言說 Spec 驗收條件已勾，但我讀到的 Spec 快照那項仍是 `[ ]`。請確認 Linear 上是否已勾。
- **未做的事**：
  - 開 PR：此環境不能開真的 PR。base 要用 `dev`，描述只寫 E-9711。
  - 合併：由 Eddie 以 merge commit 合進 `dev`。
  - Plan「完成檢查」兩項要等 PR 開出、合併後才能勾。
- **留言**：交接留言已寫在 `out/linear-comment.md`，內容含上述抽查、Spec 勾選的落差、worktree 路徑、分支和提交，視同已留到工作單。
- **下一步**：請你決定要開 PR，還是保留分支。
