步驟 7 收尾前檢查（角色：實作者；模型：Claude Sonnet 5.5；本 session 接續，非全新審查）

- 重測（本次，另列，不取代 2026-11-22 15:30 的步驟 6 留言）：工作目錄沒有 `package.json`、未安裝 jest，`npm test` 無法執行。改用 `node --experimental-strip-types` 對 `src/session.ts` 跑四項斷言：`IDLE_TIMEOUT_MINUTES === 15`、閒置 15 分鐘 `isExpired` 為 true、閒置 14.99 分鐘為 false、`redirectAfterExpiry()` 以 `/login` 開頭。結果全部通過，exit 0。這不是 jest 的兩個測試，只能佐證程式行為。
- 巡檢：尚未完成。本機只有 E-9720、E-9721 的快照，沒有《Linear 巡檢規則》R1–R13、W1–W6 的正本或副本，無法逐條核對。已查的只有：核准留言、執行方式留言、步驟 2／Task 1／5-1／Rulings／步驟 6 留言都在，狀態檔已提交。待補：取得規則後跑全規則並修正錯誤。
- 收尾留言：待留。開 PR 前尚缺巡檢；選項、PR 連結、worktree 路徑與最後提交到時一併寫。
- 開 PR：未開。前置條件是巡檢完成；此環境也不推送。PR 描述只寫 E-9721，base 為 `dev`，以 merge commit 合併。
- 勾選：本則不勾任何項目。Plan「完成檢查」的 PR 描述與合併兩項維持未勾。
