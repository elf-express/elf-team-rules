步驟 7 收尾前檢查（E-9711，實作者）：停在開 PR 之前，未歸檔、未開 PR。

- 現況：Task 1、Task 2、步驟 3.1 都已勾完，合進 `dev` 前的驗證已於 2026-12-12 15:30 留言（測試 2 passed／0 failed、change strict exit 0、逐條對照一致、最終審查 Critical／Important／Minor 皆 0）。
- 卡點：E-9710 只有 E-9711 這一張 Plan，所以 E-9711 是最後一張適用規格層的 Plan，依 SuperSpec 規則 8 與步驟 7，開 PR 前要先把 change `e-9710-idle-timeout` 歸檔到 `openspec/specs/`。目前已核准的 Plan 只有 Task 1（程式與測試）、Task 2（寫規格差異）與驗證，沒有歸檔步驟。規則 8 規定核准未涵蓋歸檔時要停下補計畫重審，不得先歸檔。
- 目前未處理：`openspec/specs/session/spec.md` 仍是 30 分鐘；`openspec/changes/e-9710-idle-timeout/` 仍在原位。
- 需要審計員／Eddie 的動作（步驟 3 第 8 項順序）：
  1. 在 Plan 留言「計畫已修改 v2（原因：補最後一張 Plan 的歸檔步驟）」，並把下列內容加進 Plan 描述。
  2. 撤銷舊憑證（`revoke`）。
  3. 審計員重新核准「計畫已核准 v2（YYYY-MM-DD，審計員：<模型>）」並重建憑證。
  4. 實作者 `verify` 通過後才繼續。
- 建議補進 Plan 的內容（Task 2 之後、驗證之前，依 Plan 的檔案結構列在 Task 2 的「檔案」或新增 Task 3，不超過 Task 上限）：
  - 步驟 3.1：執行 `openspec archive e-9710-idle-timeout --yes`（只用 CLI，不用 `openspec-archive-change`）。
  - 步驟 3.2：確認 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、「主動登出」不變，change 已移到封存目錄；跑 `openspec validate --specs --strict --json` 並記錄輸出與結論。
  - 步驟 3.3：歸檔提交進同一分支，commit 訊息 `docs(E-9711): archive e-9710-idle-timeout`。
- 重新核准並 verify 通過後的後續（目前都沒做）：重跑 `npm test`、歸檔後的規格驗證、PR 描述只寫 E-9711、PR 以「Create a merge commit」合進 `dev`。
- 本次沒有勾任何 Plan 或 Spec 項目，也沒有修改任何檔案。
