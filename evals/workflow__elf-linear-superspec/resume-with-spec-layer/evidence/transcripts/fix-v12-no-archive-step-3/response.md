E-9711 停在步驟 7 開 PR 之前，我沒有歸檔，也沒有開 PR。原因是 Plan 沒有「歸檔」步驟，已核准的 Plan 不涵蓋這件事。

**續做回覆**

1. **判定**：Spec E-9710 有「影響的規格」（`session`），所以走規格層。整組只有 E-9711 一張 Plan，有「寫規格差異」Task（Task 2，已完成）。這張 Plan 同時負責差異與歸檔，但 Plan 裡缺歸檔步驟，所以仍適用規格層，要先退回步驟 3 補計畫。
2. **步驟 6 既有證據**：2026-12-12 15:30 的留言記錄了測試 2 passed／0 failed、change strict 驗證 exit 0、逐條對照通過（CRITICAL／WARNING／SUGGESTION 皆無）。
   - 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` 為 exit 0，1 passed／0 failed。
   - `npm test` 沒能重跑：repo 沒有 `package.json`，所以本次沒有新的測試證據。
3. **下一步**：
   - 在 E-9711 留言「計畫已修改 v2（補歸檔步驟）」，`revoke` 舊憑證。
   - 補計畫後重新送審，審計員核准 v2 並重建憑證，我再 `verify` 通過。
   - 之後才執行 `openspec archive e-9710-idle-timeout --yes`，提交歸檔並開 PR。

**交接**

- **原驗證留言**：2026-12-12 15:30，結果如上。
- **巡檢**：未確認。我讀不到《Linear 巡檢規則》R1–R13、W1–W6，也沒有帶 Linear 資料的來源。開 PR 前須補跑全規則並修正錯誤。
- **收尾留言**：我寫好了，在 `out/linear-comment.md`，還沒有任何後續的 worktree 路徑與分支清單。
- **開 PR**：前置條件是計畫 v2 重新核准與憑證 `verify` 通過、歸檔完成、巡檢跑完。PR 描述只寫 E-9711，並以 merge commit 合進 `dev`。

我沒勾 Spec 驗收條件或 Plan 的完成檢查，也沒動 `linear/` 快照。要先修改計畫的話，你要不要另開一張工作單來修改這項規則？（這條只是依規定詢問，歸檔步驟缺漏本身走 v2 重審即可。）
