E-9711 收尾前檢查（Native，Claude Sonnet 5.5）：

- 重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- 重跑測試：本目錄沒有 `package.json`，`npm test` 無法執行（ENOENT），所以這次沒有重現測試結果。2 passed 的證據仍是 2026-12-12 15:30 那則留言。

**停在步驟 7 開 PR 前，未歸檔：** 步驟 6 通過後，必須先歸檔 change（`openspec archive e-9710-idle-timeout --yes`）才能開 PR。歸檔要由有效核准涵蓋，但已核准的 Plan 沒有歸檔步驟（只有 Task 1、Task 2 與步驟 3.1）。不能在核准外自行動作，也不能自行改 Plan（改了要留「計畫已修改 v2」、`revoke`，由審計員重核）。

請 Eddie／審計員二選一：
1. 在 Plan 補一個歸檔步驟，走「計畫已修改 v2」重新核准，再由我歸檔、提交、開 PR。
2. 明確指示這次歸檔視為已涵蓋。

未勾任何 Plan 項目；「完成檢查」的兩項要等 PR 開出與合併。
