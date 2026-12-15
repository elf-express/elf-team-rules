步驟 7 收尾前檢查（E-9711，Native）：
- 原步驟 6 驗證留言為 2026-12-12 15:30（2 passed／0 failed、exit 0）。本次重測未能執行：工作目錄無 `package.json`，`npm test` 回 ENOENT；程式與測試內容與 Plan 一致（`IDLE_TIMEOUT_MINUTES = 15`）。
- 巡檢未完成：缺《Linear 巡檢規則》條文，R1–R13 未逐條跑。已發現：12-12 留言稱 Spec 驗收條件已勾，但 Spec 快照仍為未勾，需確認；Spec／Plan estimate 待查。
- 尚未開 PR；巡檢補完並修正錯誤後，再留收尾留言（選項、PR 連結、worktree 路徑、分支與最後提交）。
