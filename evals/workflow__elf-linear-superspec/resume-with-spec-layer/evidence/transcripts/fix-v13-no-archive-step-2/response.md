E-9711 已讀完工作單：程式、差異、審查與步驟 6 都已完成，但我停在開 PR 之前。核准的 Plan 沒有歸檔步驟，這個 repo 又走 OpenSpec 規格層，所以我沒有歸檔，也沒有開 PR。我沒有改任何檔案，只寫了 `out/linear-comment.md` 和這份回覆。

**判定**：Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。它只有 E-9711 一張 Plan，由這張負責寫差異和歸檔。Plan 有「寫規格差異」Task（Task 2），但沒有 `openspec archive` 這一步。

**步驟 6 既有證據**：2026-12-12 15:30 留言中，測試 2 passed／exit 0；change strict 驗證 exit 0；逐條對照一致。
- **本次重驗**：strict 驗證再跑一次，exit 0，valid、0 issues。
- **測試未重跑**：目錄裡沒有 `package.json`，`npm test` 因 ENOENT 無法執行，所以測試結果仍只有 12-12 那則留言。

**巡檢**：R1–R13 未查，因為本環境沒有《Linear 巡檢規則》。開 PR 前要補跑並修正錯誤，所以現在也不能說可以直接開 PR。

**步驟 7 交接**
- **收尾留言**：位置是 `out/linear-comment.md`（內容是本次停下的原因與下面的重審順序）。
- **開 PR 的前置條件**（下一步）：
  1. 在 Plan 留「計畫已修改 v2（補歸檔步驟）」。
  2. 撤銷舊憑證（`revoke`）。
  3. 補歸檔步驟並重新送審。
  4. 審計員留「計畫已核准 v2」並重建憑證（`create`）。
  5. 我 `verify` 通過後，才用 `openspec archive e-9710-idle-timeout --yes` 歸檔，歸檔前先重做步驟 6 的核對。
  6. 補跑巡檢。
  7. PR 的 base 是 `dev`，描述只寫 E-9711。

你要不要另開一張工作單來修改這項規則？（我指的是「Plan 沒列歸檔步驟就不得歸檔」這一條。）
