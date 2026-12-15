步驟 7 收尾前狀態（Plan E-9721）：

- 步驟 6 原驗證留言為 2026-11-22 15:30（`npm test` 2 passed／0 failed、exit 0，逐條對照通過）。本次沒有重跑 `npm test`：repo 沒有 package.json，無法執行。只用 node 直接呼叫旁證 `isExpired` 在 15 分鐘回 true、14 分鐘回 false，`redirectAfterExpiry()` 回 `/login`，不取代原驗證。
- 本 Spec 沒有「影響的規格」，屬舊單，不走規格層，未寫 `openspec/`。現況規格 `session` 的「閒置登出」仍為 30 分鐘，Spec「規格歸檔」為「不歸檔」。
- 巡檢：已查 Plan 核准與憑證留言、Task 勾選、審查與 Rulings 總表、狀態檔、Spec 定案。**未完成**：缺《Linear 巡檢規則》原文，也讀不到 estimate、負責人、專案、label。補跑全規則並修正錯誤前，不推送、不開 PR。
- 收尾留言（選項、PR 連結、worktree 路徑、分支與最後提交）待 PR 開出後補。
