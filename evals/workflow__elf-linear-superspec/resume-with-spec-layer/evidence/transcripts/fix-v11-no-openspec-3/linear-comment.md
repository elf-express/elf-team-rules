步驟 7 接手（角色：實作者，Claude Sonnet 5.5，新 session，輸入範圍：分支 `feat/e-9711-idle-timeout` 目前工作樹）：

- 步驟 6 原驗證留言為 2026-12-12 15:30（`npm test` 2 passed／0 failed，exit 0），不變。
- 本次重測：此環境沒有 `package.json` 與 jest，無法跑 `npm test`。改用 node 直接載入 `src/session.ts` 做冒煙檢查：`IDLE_TIMEOUT_MINUTES === 15`、閒置剛好 15 分鐘失效、差 1 ms 未失效、`redirectAfterExpiry()` 以 `/login` 開頭，四項皆通過（exit 0）。這不取代原驗證留言。
- 巡檢：尚未完成。這個環境讀不到 Linear 巡檢規則正本，R1–R13、W1–W6 未跑，開 PR 前須補跑全規則並修正錯誤。已對照快照確認的有：核准留言、執行方式、狀態檔、最終審查與 Rulings 總表。未確認：estimate、負責人、專案、週期、核准憑證 `verify`。
- 待核對：`git log` 只看到 `68967ad fixture: baseline`，看不到 Task 1 的 commits 與狀態檔的 commit，開 PR 前請在實際分支核對。
- Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）未勾，待 PR 完成。
