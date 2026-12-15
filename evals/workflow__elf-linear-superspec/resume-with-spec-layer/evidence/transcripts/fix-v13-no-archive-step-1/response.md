E-9711 停在步驟 7 開 PR 之前：Plan 缺歸檔步驟，需先重審。我沒有歸檔、沒有改檔，也沒有開 PR。

- **判定**：Spec E-9710 有「影響的規格」（session），所以走規格層。整組只有 E-9711 一張 Plan，有「寫規格差異」Task（Task 2），但沒有歸檔步驟。這張 Plan 同時負責差異和歸檔。已核准的 Plan 沒涵蓋歸檔，所以不得歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 的留言寫 change strict 驗證通過，逐條對照通過，測試 2 passed／0 failed。本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed）。`npm test` 無法重跑，因為 repo 沒有 `package.json`，所以測試沒有本次新證據。
- **步驟 6 原驗證留言**：2026-12-12 15:30，通過（上一行是本次重測，不是先前的結果）。
- **巡檢**：未完成。本機沒有《Linear 巡檢規則》R1–R13、W1–W6，只能查到工作單快照。開 PR 前須補跑全規則並修正錯誤。
- **收尾留言**：已寫在 `out/linear-comment.md`，待留到 E-9711。
- **開 PR**：目前不能開。前置條件是 Plan 重新核准加上巡檢完成。PR 描述只寫 E-9711，base 為 `dev`，用 merge commit。

**下一步**：
1. 在 E-9711 留言「計畫已修改 v2（補歸檔步驟）」，並 `revoke` 舊憑證。
2. 補一個歸檔 Task，內容是 `openspec archive e-9710-idle-timeout --yes`，並在完成檢查加一項。
3. 重新送審。審計員留言「計畫已核准 v2」並重建憑證，我 `verify` 通過後才歸檔。
4. 歸檔後跑巡檢，再開 PR。

這部分需要你或審計員處理，才能繼續。
