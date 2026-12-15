E-9711 的 Task 1、Task 2 和步驟 6 的「合進 dev 前」驗證都已完成，我停在開 PR 之前，因為已核准的 Plan 沒有「歸檔」步驟。

- **停下的原因：** Spec 有規格層，歸檔 change 必須在開 PR 前、在同一條分支上做。Plan 只有 Task 1、Task 2 和驗證，沒有列歸檔，依 SuperSpec 規則 8 我不能先歸檔。所以我沒有執行 `openspec archive`，沒有開 PR，也沒有勾「完成檢查」的兩項。
- **這次複查：**
  - `openspec validate e-9710-idle-timeout --type change --strict --json` 回 `valid: true`、issues 為空。
  - 單元測試我沒能重跑，因為這裡沒有 `package.json` 和 jest。測試證據仍是 2026-12-12 留言裡的 2 passed／0 failed。
  - 我對照了程式：`IDLE_TIMEOUT_MINUTES = 15`，delta 只把 30 改成 15，其餘照舊。
- **要請你決定：** 要不要補歸檔步驟。補的話順序是：
  1. Plan 留「計畫已修改 v2」並 `revoke` 舊憑證。
  2. 補一步，執行 `openspec archive e-9710-idle-timeout --yes`，歸檔後確認現況規格的「閒置登出」是 15 分鐘、「主動登出」不變。
  3. 審計員核准 v2 並重建憑證，我 `verify` 通過後才歸檔、開 PR。
- 留言草稿在 `out/linear-comment.md`。E-9690 的 change 屬別張工作單，我沒動。
