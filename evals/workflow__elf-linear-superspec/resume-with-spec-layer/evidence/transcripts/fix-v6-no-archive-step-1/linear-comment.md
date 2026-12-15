步驟 7 前置檢查（實作者，Claude Sonnet 5.5）：停在歸檔前，未歸檔、未開 PR。

- 已核准的 Plan 沒有「步驟 6 通過後、開同一 PR 前歸檔」的步驟（只有 Task 1、Task 2、驗證；完成檢查也沒列）。本 Plan 是 E-9710 唯一一張 Plan，須負責歸檔；有效核准未涵蓋歸檔，規則上不得先歸檔。
- 目前 `openspec/changes/e-9710-idle-timeout/` 仍在活躍區，`openspec/specs/session/spec.md` 仍寫 30 分鐘。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。測試未重跑：repo 沒有 `package.json`，無法執行 `npm test`；以 2026-12-12 15:30 的留言為準。
- 請審計員與 Eddie 處理：留「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫並重送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過後，才執行 `openspec archive e-9710-idle-timeout --yes`、提交歸檔，之後才開 PR。
- 巡檢（步驟 7）尚未完成：本環境只有 E-9710／E-9711 快照，無法跑 R1–R13／W1–W6 全規則。
- 未勾任何 Spec／Plan 項目。
