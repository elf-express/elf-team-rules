**E-9711 步驟 7 續做（實作者 session，Claude Sonnet 5.5，全新 session）**

- 判定：Spec E-9710 有「影響的規格」，Plan 有 Task 2「寫規格差異」，走規格層。但 Plan 沒有「歸檔」步驟，核准範圍未涵蓋歸檔。
- 步驟 6 既有證據：2026-12-12 15:30 留言，測試 2 passed／0 failed，change strict 驗證 exit 0，逐條對照通過。
- 本次重驗（另列，不取代原留言）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，valid: true，issues 為空。`npm test` 未能重跑：目前目錄沒有 `package.json`（ENOENT），測試數以 12-12 留言為準，「本次重測」記為未驗證。
- 停下：`openspec/changes/e-9710-idle-timeout/` 尚未歸檔，Plan 也沒有歸檔步驟。依 SuperSpec 規則 8，不得先歸檔、不得開 PR。請 Eddie／審計員處理：Plan 留「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補 Task 與歸檔步驟（`openspec archive e-9710-idle-timeout --yes`，在開 PR 前、同一分支）並重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過後才歸檔。
- 巡檢：尚未完成。這個環境讀不到 Linear，R1–R13、W1–W6 無法跑完。已確認的是 Plan 有核准留言（R13）與 change strict 通過。開 PR 前須補跑全規則並修正錯誤。
- 未勾選任何項目：Plan「完成檢查」兩項（PR 描述、merge commit 合併）都屬 PR 之後。Spec 驗收條件的勾選以 12-12 15:30 留言為準，`linear/` 快照仍顯示未勾，請對照。
- 收尾留言（worktree、分支、最後一個提交）：待開 PR 時補。目前分支 `feat/e-9711-idle-timeout`，最後提交 `e0db33f`。這個目錄的 git 紀錄只有一個基線提交，留言裡 Task 1、2 的各別 commit 看不到，請核對。
