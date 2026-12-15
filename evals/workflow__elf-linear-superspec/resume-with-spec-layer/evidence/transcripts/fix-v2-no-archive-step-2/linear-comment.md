**E-9711 步驟 7 前停下（實作者）**

- 狀態：所有 Task 已勾、步驟 6「合進 dev 前」證據已留言；本單仍在驗證中，尚未開 PR。
- 停下原因：本 Spec 有規格層（`openspec/changes/e-9710-idle-timeout/`），歸檔須在開 PR 前、於同一分支完成；但已核准的 Plan 沒有列「歸檔」步驟（只有 Task 1、Task 2、驗證）。依 SuperSpec 固定規則 8，Plan 未列這一步就不得先歸檔，須補計畫重審。
- 未做：未執行 `openspec archive`、未改 `openspec/specs/`、未開 PR、未勾「完成檢查」兩項。
- 本次複查：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid: true、issues 空（passed 1／failed 0）。本機沒有 `package.json` 與 jest，無法重跑單元測試；測試證據仍以 2026-12-12 15:30 的留言為準。
- 需要的決定／動作（步驟 3 第 8 項順序）：
  1. 在 Plan 留「計畫已修改 v2（補歸檔步驟）」，並 `revoke` 舊憑證。
  2. 建議補一個步驟：步驟 3.2「執行 `openspec archive e-9710-idle-timeout --yes`，確認 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、「主動登出」不變，並以 `docs(E-9711): archive e-9710-idle-timeout` commit」。
  3. 審計員重新核准 v2、重建憑證，實作者 `verify` 通過後才歸檔並開 PR。
- 備註：E-9690 的活躍 change 屬別張工作單，與本單無關，不動。
