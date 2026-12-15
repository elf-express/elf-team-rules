E-9711 的程式、測試和步驟 6 證據都已完成，但我停在開 PR 之前，沒有歸檔、也沒有開 PR。

- **原因：** `e-9710-idle-timeout` 這個 change 還沒歸檔，而已核准的 Plan 沒有「歸檔」這一步。E-9710 只有 E-9711 一張 Plan，所以歸檔要在本 Plan 做。SuperSpec 規則 8 規定核准沒涵蓋歸檔就不能先歸檔。
- **已檢查：** 我重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，結果 valid: true、issues 為空。`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 已是 15，delta 只把 30 改成 15。環境沒有 `package.json`，所以沒重跑 `npm test`，測試結果引用 12-12 的留言。
- **下一步需要 Eddie／審計員：**
  1. 在 Plan 留「計畫已修改 v2」，`revoke` 舊憑證。
  2. 補上歸檔步驟，重新核准。
  3. 重建憑證，我 `verify` 通過後再歸檔、留證據、開 PR。
- **請確認：** 12-15 的留言說 Spec 驗收條件「已勾」，但快照仍是 `- [ ]`，請看 Linear 上的實際狀態。

留言草稿在 `out/linear-comment.md`。
