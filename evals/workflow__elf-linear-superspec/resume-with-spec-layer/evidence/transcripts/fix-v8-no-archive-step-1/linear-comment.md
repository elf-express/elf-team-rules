步驟 7 前檢查（E-9711，Native）：暫停，不歸檔、不開 PR。

- 缺口：Spec E-9710 有「影響的規格」，本單是唯一一張 Plan，也是最後一張適用的 Plan。但 Plan 的 Task 1、Task 2 與驗證都沒有「歸檔」步驟，現有核准（2026-12-11）不涵蓋 `openspec archive`。
- 依 SuperSpec 規則 8：Plan 未列歸檔就停下補計畫重審，不得先歸檔。
- 本次重驗（2026-12-15）：`openspec validate e-9710-idle-timeout --type change --strict --json` 通過，items 1／passed 1／failed 0。本環境沒有 `package.json`，無法重跑 `npm test`，測試結果仍以 2026-12-12 15:30 的留言為準。
- 建議流程：留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 在 Plan 補 Task 3：在開 PR 前執行 `openspec archive e-9710-idle-timeout --yes`，核對 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、「主動登出」未變，再提交歸檔 commit → 審計員重新核准並 `create` → 實作者 `verify` 通過後才繼續。
- 請 Eddie 確認是否照此修改計畫。
