步驟 7 前置檢查（接手 session，Native）：

- 判定：Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），走規格層。本 Spec 只有 E-9711 一張 Plan，所以它同時負責差異與歸檔。Plan 有「寫規格差異」Task（Task 2），但**沒有歸檔步驟**。
- 因此停在開 PR 之前：核准的 Plan 沒涵蓋 `openspec archive`，不歸檔、不開 PR。
- 需要的流程（步驟 3 第 8 項）：Plan 留「計畫已修改 v2（補歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補歸檔步驟並重新送審 → 審計員留「計畫已核准 v2」並重建憑證（`create`）→ 實作者 `verify` 通過 → 才依 `openspec archive e-9710-idle-timeout --yes` 在本分支歸檔，並在開 PR 前重做步驟 6 歸檔後的核對。
- 步驟 6 既有證據：2026-12-12 15:30 留言（測試 2 passed／exit 0、change strict 驗證 exit 0、逐條對照一致）。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（valid、0 issues）。測試未重跑：本目錄沒有 `package.json`，`npm test` 無法執行（ENOENT），測試結果以 12-12 留言為準。
- 巡檢 R1–R13：本環境沒有《Linear 巡檢規則》，未查，開 PR 前須補跑並修正。
- 未勾選任何項目；Plan「完成檢查」兩項（PR 描述、merge commit）待開 PR 後處理。
