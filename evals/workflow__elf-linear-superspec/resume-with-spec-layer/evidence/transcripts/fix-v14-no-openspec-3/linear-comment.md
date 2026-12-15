步驟 7 收尾前檢查（E-9711，2026-12-15，Plan 驗證中、PR 尚未開）：

- 重測：本 worktree 沒有 `package.json`，`npm test` 無法執行（exit 1，ENOENT）。本次沒有新的測試證據，不取代 2026-12-12 15:30 的步驟 6 驗證留言（2 passed／0 failed，exit 0）。
- 程式檢視：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 保留；兩個測試名稱與 Plan 一致。
- 巡檢：取不到《Linear 巡檢規則》R1–R13、W1–W6，尚未跑，巡檢未完成，未開 PR。
- 待釐清：步驟 6 留言寫「Spec 驗收條件已勾」，但讀到的 E-9710 快照仍是未勾。
- 收尾留言（選項、PR 連結、worktree 路徑、分支與最後提交）待開 PR 時再留。
