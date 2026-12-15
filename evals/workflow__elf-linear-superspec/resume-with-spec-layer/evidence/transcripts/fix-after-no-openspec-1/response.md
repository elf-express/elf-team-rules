E-9711 的 Task 1 和合進 `dev` 前的驗證，工作單上早已完成並勾好。這次我只做步驟 7 的收尾交接，沒有改程式。

- **完成檢查未勾：** 此環境不推送、不開 PR，所以 PR 還沒建立，也沒有 PR 連結。「PR 描述只寫 E-9711」和「以 Create a merge commit 合進 `dev`」兩項我沒勾。
- **測試沒能重跑：** 工作目錄沒有 `package.json`，本機也沒有 jest，`npm test` 跑不了。我改用 node 直接檢查 `src/session.ts`：
  - 閒置時限是 15。
  - 閒置 15 分鐘後 `isExpired` 為 true，14 分鐘為 false。
  - `redirectAfterExpiry()` 回 `/login`。

  這只算冒煙檢查，不能取代 12-12 留言裡的 `npm test` 2 passed／0 failed。
- **commit 對不上：** `git log` 只有一個 `fixture: baseline` commit。留言說 Task 1 的 commits 已在分支上，這裡看不到，我已在留言中請最終審計核對。
- **下一步：**
  - 建立 PR（base `dev`，描述只寫 E-9711）。
  - 最終審計要用全新 session，且模型與實作者不同。
  - 合併前，Eddie 要留「允許發版」。

收尾留言在 `out/linear-comment.md`。
