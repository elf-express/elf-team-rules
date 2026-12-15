步驟 7 接手檢查（實作者，Native）：停在開 PR 之前，未歸檔、未開 PR、未改任何檔案。

- 缺口：Plan 沒有「歸檔」步驟，完成檢查也沒列。E-9710 只有 E-9711 一張 Plan，所以它是最後一張適用的 Plan，要在開 PR 前歸檔 `e-9710-idle-timeout`（`openspec archive e-9710-idle-timeout --yes`）。核准沒有涵蓋歸檔，我不先做。
- 需要：在 Plan 補歸檔步驟，並依步驟 3 第 8 項走重審：留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 審計員重新核准並 `create` → 實作者 `verify` 通過後，才歸檔、再開 PR。這一步我沒有執行，請 Eddie／審計員處理。
- 重驗（本次，不取代 2026-12-12 15:30 的步驟 6 留言）：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid:true、issues:[]、1/1 通過。`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 為 15、`redirectAfterExpiry()` 保留。專案沒有 package.json，這個環境沒重跑測試，測試證據沿用 2026-12-12 15:30 留言的 2 passed／0 failed。
- 巡檢（R1–R13、W1–W6）尚未完成：巡檢規則原文不在工作單資料裡，沒辦法逐條跑。開 PR 前須補跑全規則並修正錯誤。
- 收尾資料：worktree 為目前目錄，分支 `feat/e-9711-idle-timeout`。本 repo 的 git log 只看得到 baseline 一個提交（e0db33f），留言中提到的 Task 1／2 commits 對不上，須在收尾前確認提交位置。
- 未勾：Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）。
