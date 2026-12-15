步驟 7 續做：停在歸檔前，未歸檔、未開 PR。

- 判定：Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），整組只有 E-9711 一張 Plan，Plan 有「寫規格差異」Task（Task 2）。但 Plan 已核准的內容沒有「步驟 6 通過後、開 PR 前歸檔」的步驟，完成檢查也沒列歸檔，所以現有核准不涵蓋歸檔。
- 步驟 6（2026-12-12 15:30）既有證據：測試 2 passed／0 failed、change strict 驗證 exit 0、逐條對照一致。
- 本次重測（2026-12-15）：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid: true、issues 空、exit 0。這只是重測，不取代 12-12 的驗證留言。
- 待處理：Plan 補歸檔步驟（`openspec archive e-9710-idle-timeout --yes`，核對 `openspec/specs/session/spec.md` 的合併結果，記錄歸檔 commit），走重審：留「計畫已修改 v2（原因：補歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 審計員重新核准 v2 並重建憑證（`create`）→ 實作者 `verify` 通過後才歸檔。請 Eddie 決定是否照此補。
- 另一項待核對：Spec 快照的「閒置登出」驗收條件仍是 `[ ]`，但 12-12 留言寫「已勾」。請確認 Linear 上實際是否已勾。
- 巡檢：本次沒有讀到巡檢規則（R1–R13、W1–W6）的正本，全規則巡檢未完成，開 PR 前須補跑並修正錯誤。
- 收尾留言（worktree 路徑、分支、最後提交）待開 PR 時一併留；「Rulings I made」總表已在 12-12 14:05 留過。
