**步驟 7 收尾前檢查（E-9711，2026-12-15）**

- 結論：不歸檔、不開 PR，停在收尾選單前。
- 缺口：E-9710 只有 E-9711 一張 Plan，它就是疊加順序最後一張。Plan 的 Task 2 只有「寫規格差異」，沒有「開 PR 前在同一分支執行 `openspec archive e-9710-idle-timeout --yes`」的步驟，完成檢查也沒有。已核准的 Plan 沒涵蓋歸檔，不得先歸檔。
- 補救順序：在 Plan 留「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過 → 歸檔、重跑 strict 驗證、補留證據 → 開 PR。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。測試未重跑：工作目錄沒有 package.json，也沒有 jest，npm test 無法執行；沿用 2026-12-12 15:30 留言的 2 passed／0 failed。
- 巡檢 R1–R13：本環境讀不到《Linear 巡檢規則》全文，未跑，不宣稱通過。開 PR 前須補跑全規則並修正錯誤。
- 不勾任何項目。Spec 快照的驗收條件仍是未勾，與 12-12 留言「已勾」不一致，待確認。
