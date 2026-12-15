**判定**　Spec E-9710 有「影響的規格」，所以走規格層。整組 Plan（只有 E-9711）有「寫規格差異」Task，但缺歸檔步驟，所以先退回步驟 3 補計畫。E-9711 同時負責差異與歸檔。

**步驟 6 既有證據**　2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照通過（閒置登出）。本次重驗：strict 驗證再次 exit 0。`npm test` 沒有重跑，因為 repo 沒有 package.json，測試結果沿用原留言，標為未重測。

**下一步**　停在開 PR 之前，沒有歸檔、沒有推送，也沒有改程式。原因是已核准的 Plan 沒有列歸檔步驟（SuperSpec 規則 8）。請 Eddie 或審計員依序做：
1. 在 Plan 留言「計畫已修改 v2（補歸檔步驟）」，再 `revoke` 舊憑證。
2. 補上 `openspec archive e-9710-idle-timeout --yes` 與歸檔後核對現況規格的步驟，並重新送審。
3. 審計員留言「計畫已核准 v2」並重建憑證。
4. 實作者 `verify` 通過後，我才歸檔並提交。

**步驟 7 交接**
- 步驟 6 原驗證留言：2026-12-12，測試 2 passed、strict 與逐條對照通過。
- 巡檢：本次只查了 strict 驗證和 Plan 缺歸檔步驟。R1–R13、W1–W6 其餘規則未跑，開 PR 前須補跑並修正。
- 收尾留言：尚未留。待補 PR 連結、worktree 路徑 `<RUN>/work`、分支 `feat/e-9711-idle-timeout` 和最後一個提交。
- 開 PR：前置條件是 Plan v2 核准且 `verify` 通過、歸檔已提交、巡檢完成。PR base 為 `dev`，描述只寫 E-9711，並用 merge commit。

工作單留言草稿在 `out/linear-comment.md`。
