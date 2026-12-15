計畫已修改 v2（原因）：E-9711 是 E-9710 唯一一張 Plan，開 PR 前要歸檔 change `e-9710-idle-timeout`（SuperSpec 規則 8），但目前 Plan 沒有歸檔步驟，且 Plan 只有「寫規格差異」Task、沒有歸檔項。依步驟 3 第 8 項，請審計員核准補上以下步驟後，才歸檔、開 PR：

- 步驟 6 通過後、開 PR 前：執行 `openspec archive e-9710-idle-timeout --yes`，確認 `openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘、「主動登出」不變，歸檔後再跑 `openspec validate --specs --strict`，把輸出留言到本單，並用 `chore(E-9711)` 或 `docs(E-9711)` 提交進本分支。

目前狀態：本單先不歸檔、不開 PR。需先 `revoke` 舊憑證，審計員重新核准並 `create` 新憑證、實作者 `verify` 通過後才繼續。

另：本機沒有 `package.json`，`npm test` 無法重跑（ENOENT），測試證據沿用 2026-12-12 15:30 留言。本次重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：valid true、issues 空、exit 0。
