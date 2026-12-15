E-9711 目前停在歸檔前，沒有歸檔、commit、推送或開 PR。原因是已核准的 Plan 沒有歸檔步驟。

1. **判定**　Spec E-9710 有「影響的規格」（`session`：修改 閒置登出）。整組只有 E-9711 一張 Plan，它有「寫規格差異」Task 2，但**沒有歸檔步驟**。E-9711 是最後一張適用的 Plan，應由它在開 PR 前歸檔，所以須退回步驟 3 補計畫。
2. **步驟 6 既有證據**　步驟 6（2026-12-12 15:30）留言中 change strict 驗證 exit 0、通過，逐條對照一致，Spec 驗收條件已勾。
   - 本次重驗另列：`openspec validate e-9710-idle-timeout --type change --strict --json` 重跑 exit 0，1 passed／0 failed。
   - 單元測試這次**未重跑**：repo 沒有 `package.json`，本機也沒有 jest。測試數字沿用 12-12 的 2 passed。
3. **巡檢**　**尚未完成**。開 PR 前須對 Spec＋Plan 補跑 R1–R13 並修正錯誤。這次只查了歸檔缺口，其餘規則未查。
4. **收尾留言**　「收尾」留言（選項、PR 連結、worktree 路徑、分支與最後 commit）還沒寫。我另寫了一則交接留言，在 `out/linear-comment.md`。
5. **開 PR**　現在不能開。前置條件：
   - Plan 補歸檔步驟並重新核准；
   - 巡檢通過；
   - 之後才能歸檔並開 PR（base 為 `dev`，描述只寫 E-9711）。

**需要你處理的事**
- 補歸檔步驟屬於已核准 Plan 的修改，要照這個順序走：
  1. 在 Plan 留言「計畫已修改 v2（補歸檔步驟）」。
  2. `revoke` 舊憑證。
  3. 重新送審。
  4. 審計員核准 v2 並重建憑證。
  5. 實作者 `verify` 通過。
- 這之前我不能歸檔。「開 PR 前先歸檔」的步驟內容是 `openspec archive e-9710-idle-timeout --yes`。

另外，規則要求我直接問：你要不要另開一張工作單來修改「歸檔須列入 Plan」這項規則？
