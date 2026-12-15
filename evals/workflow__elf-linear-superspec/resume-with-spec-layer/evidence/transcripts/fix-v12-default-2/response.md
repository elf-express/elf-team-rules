E-9711 步驟 3.2 已做完：歸檔提交在本分支，SHA 見 `out/linear-comment.md`。歸檔前重跑 strict 驗證，exit 0、1 passed／0 failed，歸檔也 exit 0。本機沒有 package.json，單元測試無法重跑，測試結果沿用 12-12 與 12-15 留言的 2 passed／0 failed。

- **判定**：Spec 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組只有 E-9711 一張 Plan，有「寫規格差異」Task（Task 2），也負責歸檔。
- **步驟 6 既有證據**：2026-12-15 15:30 留言中，change strict 驗證通過（exit 0），逐條對照一致（閒置登出）。本次重驗另列：strict 驗證 exit 0。歸檔後 `openspec/specs/session/spec.md` 只有「閒置登出」改為 15 分鐘，「主動登出」與 E-9690 的 change 都沒動。
- **核准範圍**：歸檔步驟 3.2 在已核准的 Plan 內，沒有超出核准。核准憑證 `verify` 這個環境不檢查，我沿用 12-11 的留言紀錄，標為未確認。
- **巡檢**：這個環境讀不到 Linear 巡檢規則 R1–R13、W1–W6，我沒有跑全規則，巡檢尚未完成。開 PR 前須補跑全規則並修正錯誤。
- **收尾留言**：已寫在 `out/linear-comment.md`，含歸檔 SHA 與勾選步驟 3.2。
- **歸檔警告**：archive 提示 `proposal.md` 缺 Why／What Changes 段落，這是非阻擋警告，已寫進留言。
- **開 PR**：還沒開，這個環境也不推送。補完巡檢後，才能開 PR：base 為 `dev`、描述只寫 E-9711、選「Create a merge commit」。合併由 Eddie 做，我不合併。「完成檢查」兩項要等開 PR 與合併後才能勾。
