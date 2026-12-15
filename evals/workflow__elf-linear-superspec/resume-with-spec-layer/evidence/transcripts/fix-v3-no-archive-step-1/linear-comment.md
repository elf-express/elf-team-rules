步驟 7 前停下：已核准的 Plan 沒有「歸檔」步驟。

- 現況：Task 1、Task 2、步驟 3.1 都已完成並有證據（測試 2 passed／0 failed、change strict 驗證 exit 0、5-1 審查 Critical 0／Important 0）。E-9711 是 E-9710 唯一一張 Plan，也就是最後一張適用 Plan，須在開 PR 前歸檔 `e-9710-idle-timeout`。
- 缺口：Plan 只有「PR 描述只寫 E-9711」「以 merge commit 合進 dev」兩項完成檢查，沒有規格層範本的「步驟 6 通過後、開同一 PR 前歸檔」步驟，核准沒有涵蓋歸檔。依 SuperSpec 規則 8，Plan 未列這一步就不得先歸檔。
- 未做：沒有執行 `openspec archive`，沒有改 `openspec/specs/`，沒有開 PR，沒有勾 Spec 驗收條件，也沒有勾 Plan 完成檢查的兩項。
- 建議補入的步驟（寫在「驗證」之後）：`- [ ] 步驟 3.2：步驟 6 通過後、開 PR 前，在 repo 根目錄執行 openspec archive e-9710-idle-timeout --yes；核對 openspec/changes/archive/ 保留原 proposal 與差異、openspec/specs/session/spec.md 的「閒置登出」改為 15 分鐘且「主動登出」不變；記錄命令、exit code、歸檔路徑、commit SHA。`
- 需要的順序：在 Plan 留「計畫已修改 v2（補歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後，才歸檔、提交、開 PR。
- 另一項：Plan 狀態與 5-1 留言都寫「驗證中」，這裡不影響；開 PR 時會自動回到進行中，屬正常。
- 待 Eddie 決定：是否同意補上述步驟並重新送審。
