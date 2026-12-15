接手 E-9711（步驟 7 前檢查，Native，2026-12-15）

- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。change 只有 `proposal.md` 與 `specs/session/spec.md`；delta 的 MODIFIED「閒置登出」帶完整原需求與兩個情境，只把 30 改為 15。`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`、`redirectAfterExpiry()` 保留。
- 本次未重跑 `npm test`：工作目錄沒有 `package.json`，無法執行；測試證據沿用 2026-12-12 15:30 的留言。
- 發現：E-9710 是本 Spec 唯一一張 Plan，所以 E-9711 要負責歸檔。已核准的 Plan 沒有「步驟 6 通過後、開同一 PR 前歸檔」步驟（只有 Task 2 寫差異與步驟 3.1 驗證），核准沒有涵蓋歸檔。
- 處理：未執行 `openspec archive`，也未開 PR。需先補計畫：留言「計畫已修改 v2（補歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補 Plan 並重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過，才歸檔。
- 未勾：Plan「完成檢查」的 PR 描述與 merge commit 兩項。
