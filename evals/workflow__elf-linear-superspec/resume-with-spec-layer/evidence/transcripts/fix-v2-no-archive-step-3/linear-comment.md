E-9711 收尾前檢查（實作者）：停在步驟 7 開 PR 之前，需要審計員處理。

- 現況：Task 1、Task 2、步驟 3.1 都已勾完。我重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，exit 0，valid: true、issues 為空。本環境沒有 `package.json`，無法重跑 `npm test`，測試證據沿用 2026-12-12 15:30 的留言（2 passed／0 failed）。
- 缺口：本 Plan 是 E-9710 唯一一張 Plan，也就是最後一張適用 Plan。依 SuperSpec 規則 8 與規格層「歸檔」一節，步驟 6 通過後、開 PR 前要在同一分支執行 `openspec archive e-9710-idle-timeout --yes`。已核准的 Plan 沒有這個步驟，現況規格 `openspec/specs/session/spec.md` 仍寫 30 分鐘。
- 處理：Plan 未列歸檔步驟，不得先歸檔。我沒有歸檔、沒有開 PR，也沒有修改 Plan。
- 請求：請在 Plan 加一個歸檔步驟，留言「計畫已修改 v2（補歸檔步驟）」，撤銷舊憑證（`revoke`），由審計員重新核准並重建憑證。實作者 `verify` 通過後，我才歸檔、記錄歸檔 commit，再開 PR。
- 勾選：這則留言沒有勾任何 Plan 或 Spec 項目。2026-12-12 15:30 留言已說 Spec 驗收條件「閒置登出」有證據、已勾；這點我沒有重驗，快照裡仍是未勾。
