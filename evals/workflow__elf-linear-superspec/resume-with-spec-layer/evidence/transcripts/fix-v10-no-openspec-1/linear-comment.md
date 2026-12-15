接手 E-9711（步驟 7 收尾前檢查，實作者 session：Claude Sonnet 5.5）

- 狀態判斷：Plan 驗證中、PR 尚未開、尚未合進 `dev`，接步驟 7。
- 本次重測（不取代 2026-12-12 15:30 的步驟 6 原驗證留言）：本機沒有 package.json，也沒有 jest，`npm test` 跑不起來。改用 `node --experimental-strip-types` 直接呼叫 `src/session.ts`，不是正式測試：`IDLE_TIMEOUT_MINUTES=15`；閒置剛好 15 分鐘 `isExpired`=true；差 1 ms `isExpired`=false；`redirectAfterExpiry()`=`/login`。
- 巡檢（R1–R13、W1–W6）：尚未完成。規則全文在 Linear《Linear 巡檢規則》，工作目錄沒有，所以沒有逐條跑。只用本機快照做了這幾項：Plan 有「計畫已核准」（2026-12-11）且之後沒有「計畫已修改」；有「執行方式：Native」；Plan 的 Task 步驟都已勾；5-1 與「Rulings I made」留言都在。
- 待補或不一致：① Spec 快照的驗收條件仍是 `[ ]`，但 15:30 留言寫「已勾」，需到 Linear 確認；② `git log` 只有 baseline 一個提交，看不到 Task 1 的提交，留言寫的 commits 無法核對；③ Spec 底下只有 E-9711 一張 Plan，無群組問題。
- 未開 PR、未推送。開 PR 前須先補跑巡檢全規則並修正錯誤；完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）待開 PR 後勾。
