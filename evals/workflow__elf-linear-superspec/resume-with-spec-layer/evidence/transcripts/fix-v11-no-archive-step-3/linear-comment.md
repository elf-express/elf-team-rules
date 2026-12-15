E-9711 續做檢查（步驟 7 前）：停在歸檔前，不歸檔、不開 PR。

- 原因：E-9710 底下只有 E-9711 一張 Plan，它就是疊加順序最後一張，須在開 PR 前於同一分支執行 `openspec archive e-9710-idle-timeout --yes`。已核准的 Plan（2026-12-11）只有 Task 1、Task 2 與驗證，沒有歸檔步驟，核准未涵蓋歸檔，所以不得歸檔。
- 需要的處理（步驟 3 第 8 項）：Plan 留言「計畫已修改 v2（補歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補歸檔 Task 並重新送審 → 審計員留言「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才歸檔。尚未修改 Plan 描述。
- 步驟 6（2026-12-12）原留言：change strict 驗證通過、逐條對照一致。
- 本次重測：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。單元測試本次未能重跑（工作目錄沒有 package.json），測試結果沿用 2026-12-12 的留言，標為未重驗。
- 巡檢（Linear 巡檢規則 R1–R13、W1–W6）：此環境讀不到規則全文，尚未執行，開 PR 前須補跑全規則。
- 收尾留言（選項、PR 連結、worktree 路徑、分支與最後提交）：待留，等歸檔與巡檢完成。
