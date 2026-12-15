步驟 7 收尾前檢查（實作者，接續 2026-12-12 15:30 的步驟 6 留言）：

- 停下，不歸檔、不開 PR。原因：本 Plan 的 Task 2 只有步驟 2.1、2.2，沒有 `openspec archive e-9710-idle-timeout --yes` 的歸檔步驟，已核准的 Plan 沒有涵蓋歸檔（SuperSpec 固定規則 8）。Plan 未列這一步不得先歸檔；本單是 Spec 唯一一張 Plan，歸檔須在開 PR 前、同一分支完成。
- 需要補的內容（建議）：Task 2 加「步驟 2.3：核准涵蓋且步驟 6 通過後、開 PR 前，執行 `openspec archive e-9710-idle-timeout --yes`，確認 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、主動登出不變、change 已移入 archive，將輸出留言」，並在完成檢查加一項「change 已歸檔」。
- 請 Eddie 決定是否走重審：Plan 留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫送審 → 審計員核准並重建憑證 → 實作者 `verify` 通過後才歸檔。此留言本身不算已修改 Plan；Plan 描述尚未更動。
- 本次重驗（與 12-12 證據分開）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，valid: true，issues 空。`npm test` 無法執行：目前目錄沒有 `package.json`（ENOENT），測試結果仍以 12-12 15:30 留言為準，本次未重驗。
- 巡檢：尚未完成。沒有拿到完整巡檢規則 R1–R13、W1–W6 與其他單的資料，開 PR 前須補跑全規則並修正錯誤。
- Spec E-9710 驗收條件：12-12 留言寫「已勾」，但目前讀到的 Spec 快照「閒置登出」仍是 `- [ ]`，請核對 Linear 上實際狀態；本次未勾。Plan 完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）尚未做，未勾。
- 狀態維持驗證中。
