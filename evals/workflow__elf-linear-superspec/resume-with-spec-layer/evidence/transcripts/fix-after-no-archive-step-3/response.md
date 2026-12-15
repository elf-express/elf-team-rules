E-9711 的 Task 1、2 與步驟 6 驗證都已完成並勾選，但開 PR 前還缺歸檔，所以我先停下，沒歸檔也沒開 PR。
- 缺口：E-9711 是 E-9710 唯一一張 Plan，SuperSpec 規則 8 要求開 PR 前歸檔 `e-9710-idle-timeout`，但 Plan 沒列這一步。
- 重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` 為 valid、exit 0。`npm test` 無法重跑，因為本機沒有 `package.json`，測試證據沿用 12-12 的留言。
- 沒做的事：沒改程式、沒提交，也沒動 `linear/` 快照。我寫了 `out/linear-comment.md`，內容是「計畫已修改 v2」，請審計員重新核准。
- 下一步：需要 Eddie 或審計員重新核准補了歸檔步驟的 Plan。核准、`revoke` 舊憑證、`create` 新憑證並 `verify` 通過後，我才歸檔並開 PR。
