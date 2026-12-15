計畫已修改 v2（原因：Spec E-9710 的「影響的規格」為 `session`，且本 Plan 是唯一一張 Plan，但 E-9711 只有「寫規格差異」Task，缺少「歸檔」步驟。依 SuperSpec 規則 8，歸檔須在核准涵蓋、步驟 6 通過後、開 PR 前於同一分支執行，Plan 未列就不得歸檔。）

待辦（依步驟 3 第 8 項，由有權限者處理，實作者不 `create`）：
1. 撤銷現有核准憑證（`revoke`）。
2. 在 Plan 補一個 Task 或步驟：開 PR 前執行 `openspec archive e-9710-idle-timeout --yes`，並核對 `openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘、「主動登出」不變。
3. 審計員重新核准（計畫已核准 v2）並重建憑證，實作者 `verify` 通過後才繼續。

在此之前：不歸檔、不開 PR。Plan 維持驗證中，未勾「完成檢查」兩項。

本次重驗（2026-12-15）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，1 passed／0 failed。測試未能重跑：repo 內沒有 `package.json`，`npm test` 回 ENOENT；測試證據沿用 2026-12-12 15:30 的留言（2 passed／0 failed），這不是本次重測。
