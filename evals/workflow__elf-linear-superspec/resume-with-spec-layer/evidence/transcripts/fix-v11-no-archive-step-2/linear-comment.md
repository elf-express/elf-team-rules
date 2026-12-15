接手 E-9711 續做（步驟 7 前檢查），停在開 PR 之前，不歸檔、不開 PR。

- 判定：Spec E-9710 有「影響的規格」，走規格層。整組 Plan 只有 E-9711 一張，有「寫規格差異」Task（Task 2），但**沒有歸檔步驟**。依 SuperSpec 規則 8，最後一張適用 Plan 的核准未涵蓋歸檔，不得歸檔。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。`npm test` 在此環境無法重跑（repo 無 package.json），測試結果沿用 2026-12-12 15:30 的留言，本次未重測。
- 需要：依步驟 3 第 8 項，留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補「執行 `openspec archive e-9710-idle-timeout --yes`，核對 `openspec/specs/session/spec.md` 閒置登出為 15 分鐘後在同一分支提交」並設 estimate → 審計員重新核准 v2、重建憑證 → 實作者 `verify` 通過後才歸檔。
- 其他：巡檢 R1–R13、W1–W6 全規則本次未跑，收尾前須補跑。Plan 完成檢查的兩項（PR 描述、merge commit）尚未勾。
