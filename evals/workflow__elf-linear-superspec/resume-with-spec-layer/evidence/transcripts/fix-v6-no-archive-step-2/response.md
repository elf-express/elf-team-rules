E-9711 停在步驟 7 開 PR 前：Plan 沒有列歸檔步驟，所以我沒有歸檔，也沒有開 PR。

1. **判定**　Spec 有「影響的規格」，Plan 有「寫規格差異」Task（Task 2），因此走規格層。但本 Plan 是唯一一張，卻沒有「歸檔 `e-9710-idle-timeout`」的步驟。核准沒涵蓋歸檔，依規則 8 不能歸檔。
2. **步驟 6 既有證據**　2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照一致。本次我重跑 strict 驗證，結果相同（exit 0，1 passed／0 failed）。`npm test` 沒重跑：目錄裡沒有 `package.json`，測試證據只有原留言。
3. **下一步**
   - 需要審計員流程：在 Plan 留言「計畫已修改 v2」→ `revoke` 舊憑證 → 補上歸檔步驟（`openspec archive e-9710-idle-timeout --yes`，再核對現況規格已是 15 分鐘）→ 重新核准並重建憑證 → 我 `verify` 通過後才歸檔。
   - 歸檔完成後才能開 PR。PR 描述只寫 E-9711，以 merge commit 合進 `dev`。完成檢查那兩項因此還沒勾。
   - 巡檢：我只查了 Plan 勾選、核准與驗證留言、change 結構。全規則 R1–R13、W1–W6 的正本不在這份資料裡，開 PR 前還要補跑。
   - 另外，`e-9690-remember-me` 是別張工作單的活躍 change，不在本單範圍，我沒動。

工作單留言草稿在 `out/linear-comment.md`。程式、測試和 `linear/` 都沒改。

你要不要另開一張工作單來修改這項規則？（指「Plan 要列歸檔步驟」這條）
