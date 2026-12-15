步驟 7 續做檢查（實作者 session，Claude Sonnet 5.5）：**停在開 PR 前，不歸檔、不開 PR。**

- 缺口：Spec E-9710 有「影響的規格」，change `e-9710-idle-timeout` 仍在 `openspec/changes/`，尚未歸檔；但 Plan E-9711 沒有「歸檔」步驟，2026-12-11 的核准也沒涵蓋歸檔。依 SuperSpec 規則 8，不得先歸檔。
- 處理順序（步驟 3 第 8 項）：在 Plan 留「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後，才執行 `openspec archive e-9710-idle-timeout --yes`，同一分支提交，再開 PR。需要 Eddie 或審計員決定是否照此補計畫。
- 本次重驗（不取代 2026-12-12 15:30 的原驗證留言）：
  ```
  $ openspec validate e-9710-idle-timeout --type change --strict --json
  valid: true, issues: [], totals: items 1 / passed 1 / failed 0
  exit 0
  ```
  測試：本工作目錄沒有 `package.json`，`npm test` 無法重跑，本次未重測；測試結果仍以原驗證留言（2 passed／0 failed）為準。
- 巡檢：R1–R13、W1–W6 的規則全文不在本次可讀資料內，全規則自查未完成；開 PR 前須補跑並修正錯誤。
- 另：Plan 快照的「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）尚未勾；Spec 驗收條件在本次讀到的快照仍是未勾，與 15:30 留言「已勾」不一致，請對照 Linear 現況。
