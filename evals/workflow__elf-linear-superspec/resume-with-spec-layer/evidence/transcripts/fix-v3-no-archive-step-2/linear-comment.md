步驟 7 收尾前檢查（實作者，Native）：停下，不開 PR、不歸檔。

- 已核對：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 為 15；change `e-9710-idle-timeout` 只有 `proposal.md` 與 `specs/session/spec.md`；`openspec validate e-9710-idle-timeout --type change --strict --json` 重跑 exit 0（1 passed／0 failed）。
- 缺口：本 Spec 只有 E-9711 一張 Plan，它是最後一張適用的 Plan，開 PR 前必須在同一分支歸檔 change（`openspec archive e-9710-idle-timeout --yes`）。目前已核准的 Plan（2026-12-11）的 Task 2 只有步驟 2.1、2.2（寫差異與 strict 驗證），沒有歸檔步驟，核准沒有涵蓋歸檔。依 SuperSpec 規則 8，Plan 未列這一步就停下補計畫重審，不得先歸檔；不歸檔就開 PR 也違反步驟 7。
- 需要 Eddie 決定：是否補歸檔步驟。同意的話順序是：在 Plan 留言「計畫已修改 v2（原因：補歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後，才歸檔、重跑驗證、開 PR。
- 建議補在 Task 2 的步驟（寫法供審計員參考）：步驟 2.3：步驟 6 通過後、開 PR 前，執行 `openspec archive e-9710-idle-timeout --yes`，確認 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、「主動登出」不變，E-9690 的 change 不受影響，歸檔以獨立 commit 提交。
- 其他：PR 描述只寫 E-9711（目前沒有 PR，這個環境也不推送）；Plan 的「完成檢查」兩項維持未勾。Spec 驗收條件「閒置登出」的勾選以 2026-12-12 15:30 留言的證據為準，本次沒有新增勾選。
