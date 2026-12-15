E-9711 停在步驟 7 開 PR 之前，因為已核准的 Plan 沒有涵蓋歸檔。我沒有歸檔、沒有開 PR，也沒有改任何程式或檔案，只新增了 `out/`。

- **缺口**：E-9710 只有 E-9711 這一張 Plan，所以開 PR 前要在同一分支歸檔 change `e-9710-idle-timeout`。但 Plan 的 Task 2 只有 2.1、2.2（寫差異、strict 驗證），沒有歸檔步驟。照 SuperSpec 規則 8，Plan 沒列這一步就要停下補計畫，不能先歸檔。
- **已核對**：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 是 15。`openspec validate e-9710-idle-timeout --type change --strict --json` 重跑 exit 0（1 passed／0 failed）。我沒重跑 `npm test`，這個 repo 沒有 `package.json`，測試結果沿用 12-12 15:30 留言的紀錄（2 passed）。
- **需要你決定**：要不要補歸檔步驟。同意的話順序是：Plan 留言「計畫已修改 v2」→ `revoke` 舊憑證 → 審計員重新核准並 `create` → 我 `verify` 通過。之後才歸檔、重跑驗證、開 PR（描述只寫 E-9711，由你合進 `dev`）。
- **留言草稿**：`out/linear-comment.md`，含建議補的步驟 2.3 寫法。

要不要另開一張工作單來調整這個流程規則（讓 Plan 範本預設帶歸檔步驟）？
