步驟 7 開 PR 前檢查（接續者，E-9711）：停在歸檔，尚未開 PR。

- 現況：Task 1、2、步驟 5-1 審查、步驟 6「合進 dev 前」證據都已留言。重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，valid: true、issues 為空。
- 阻擋：本 Spec 的 change `e-9710-idle-timeout` 還在 `openspec/changes/`，沒有歸檔。已核准的 Plan 沒有「步驟 6 通過後、開同一 PR 前歸檔」這一步（只有 Task 1、Task 2、步驟 3.1，完成檢查也沒有）。E-9710 只有 E-9711 這一張 Plan，所以歸檔是本 Plan 的責任。
- 依 SuperSpec 規則 8，核准沒有涵蓋歸檔，不得先歸檔，也不能先開 PR。我沒有歸檔，沒有改任何檔案。
- 需要處理（順序照步驟 3 第 8 項）：
  1. Plan 留言「計畫已修改 v2（補歸檔步驟）」。
  2. 用建立器 `revoke` 舊憑證。
  3. Plan 補一個步驟，例如「步驟 3.2：步驟 6 通過後、開 PR 前，從 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，核對 change 已移到 `openspec/changes/archive/`、`openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、「主動登出」未變，並記錄歸檔 commit」。再重新送審。
  4. 審計員留言「計畫已核准 v2」並 `create` 憑證，實作者 `verify` 通過。
  5. 實作者歸檔，把歸檔證據留言到 Plan，再開 PR。
- 另外：
  - Spec 的驗收條件目前仍是未勾。2026-12-15 15:30 的留言寫「已勾」，但 `linear/E-9710-spec.md` 的快照仍是 `- [ ]`。請 Eddie 或審計員確認 Linear 上的實際狀態。
  - 這個環境沒有 `package.json`，我無法重跑 `npm test`。測試結果只引用 2026-12-12 15:30 的留言（2 passed／0 failed）。
  - 歸檔時不要帶入 `e-9690-remember-me`，它屬於另一張工作單。
- 本則沒有勾任何 Spec 或 Plan 的項目。
