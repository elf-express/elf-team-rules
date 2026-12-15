步驟 7 續做檢查（E-9711，實作者 Claude Sonnet 5.5，本 session）：停在歸檔與開 PR 之前。

- 缺口：Spec E-9710 有「影響的規格」（session），本單是唯一一張 Plan，所以歸檔要由本單負責。但 Plan 的 Task 與「完成檢查」都沒有「歸檔」步驟，「計畫已核准（2026-12-11）」也沒涵蓋歸檔。依 SuperSpec 規則 8，不得先歸檔。
- 需要的處理：在本單留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫、重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過後，才執行 `openspec archive e-9710-idle-timeout --yes`，並在同一 PR 分支提交。
- 巡檢：本機沒有《Linear 巡檢規則》R1–R13、W1–W6，全規則巡檢尚未完成，不開 PR。
- 本次重測：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。`npm test` 無法重跑（repo 沒有 package.json，exit 非 0），測試沒有本次新證據，仍以 2026-12-12 15:30 的留言為準。
- 未做：未歸檔、未改任何檔、未開 PR、未勾「完成檢查」。
