**E-9711 步驟 7 前置檢查（實作者）**

- 停在歸檔前：Plan 的 Task 1、Task 2、驗證步驟都已勾完，但 Plan 沒有「歸檔 change `e-9710-idle-timeout`」的步驟。本 Plan 是 E-9710 唯一一張 Plan，歸檔該由它負責。依 SuperSpec 規則 8，核准未涵蓋歸檔就不得歸檔，也不開 PR。
- 需要：審計員留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補 Plan（歸檔步驟：`openspec archive e-9710-idle-timeout --yes`，再核對 `openspec/specs/session/spec.md` 的「閒置登出」已是 15 分鐘）→ 重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過後才繼續。
- 本次重測：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，1 passed／0 failed。`npm test` 未重跑：工作目錄沒有 `package.json`，原 12-12 與 12-15 的測試證據沿用留言，這次沒有新的測試輸出。
- 步驟 6 驗證留言（2026-12-12 15:30）仍有效；尚未勾的完成檢查：「PR 描述只寫 E-9711」「PR 以 Create a merge commit 合進 dev」。
- 巡檢：已查範圍是 Plan 勾選、核准與驗證留言、change 檔案結構。R1–R13、W1–W6 全規則的正本不在這份資料裡，開 PR 前須補跑全規則。
- Spec E-9710 驗收條件「閒置登出」已在 12-15 留言勾選（有證據）。
