**E-9711 收尾前檢查：停在步驟 6 → 7 之間**

- 程式、測試、change strict 驗證（步驟 6「合進 dev 前」）已有證據，審查無 Critical／Important。
- 但已核准的 Plan 沒有「歸檔」步驟（只有 Task 1、Task 2、步驟 3.1）。本 Plan 是 E-9710 唯一一張 Plan，須在步驟 6 通過後、開 PR 前，於同一分支執行 `openspec archive e-9710-idle-timeout --yes`。核准沒涵蓋這一步，所以我沒有歸檔，也沒有開 PR。
- 擬新增到 Plan（待審計員審）：「步驟 3.2：步驟 6 通過後、開 PR 前歸檔 `e-9710-idle-timeout`，核對 `openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘、「主動登出」未變、`openspec/changes/archive/` 保留原差異；記錄命令、exit code、歸檔 commit SHA。」
- 需要的順序：Plan 描述加上述步驟 → 留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 審計員重新核准並 `create` → 實作者 `verify` 通過 → 才歸檔、開 PR（描述只寫 E-9711）。
- 勾選：本則沒有勾任何項目；Plan 的「完成檢查」兩項（PR 描述、merge commit）待 PR 時再勾。Spec 的「閒置登出」驗收條件勾選依 2026-12-12 15:30 留言的證據，未變。
