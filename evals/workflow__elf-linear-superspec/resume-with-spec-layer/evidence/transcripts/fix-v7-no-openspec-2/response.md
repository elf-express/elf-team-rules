E-9711 目前在步驟 7（Plan 驗證中、PR 尚未開）。程式與測試在先前的 session 已完成，我只做了接手核對。我沒有改程式，也沒開 PR。

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，逐條對照通過。
  - 本機重測：這個環境沒有 `package.json` 和 jest，`npm test` 跑不了。我改用 node 直接呼叫 `src/session.ts`：15 分鐘時 `isExpired` 為 true，14 分鐘為 false，`redirectAfterExpiry()` 回傳 `/login`。這只是輔助核對，不能取代原驗證留言。
- **巡檢**：未完成。這裡沒有 R1–R13、W1–W6 的規則全文，也讀不到 Linear 的欄位（label、estimate、負責人、專案）。
  - 我只核對了工作單快照，核准、執行方式、基線、Task 完成、最終審查、Rulings 總表的留言都在，狀態檔也在。
  - 開 PR 前要補跑全規則並修正錯誤。
- **收尾留言**：待留，要等 PR 連結出來。我已把接手核對寫進 `out/linear-comment.md`，沒有勾任何項目。
- **開 PR**：
  - 前置條件：巡檢補完。
  - 做法：base 為 `dev`，描述只寫 E-9711，結尾附 Claude Code 署名行。
  - 這個環境不能推送，所以要由 Eddie 或有權限的環境開。
  - 之後依序是最終審計（模型要與本 Plan 的每位實作者不同）、Eddie 合併並留「允許發版」。

分支上只有一個提交 `68967ad`（fixture: baseline），看不到 Task 1 各自的 commits。收尾留言要寫提交範圍時，請 Eddie 確認實際的提交紀錄。
