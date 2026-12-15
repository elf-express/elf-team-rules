歸檔 commit `e2f1934` 已完成（步驟 3.2），分支上沒有其他變更；還沒推送、沒開 PR。

- **判定**：Spec E-9710 有「影響的規格」，整組只有 E-9711 一張 Plan，且有「寫規格差異」Task（Task 2），所以走規格層。E-9711 負責差異，也負責歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照一致。本次歸檔前另跑一次 strict，exit 0。
- **歸檔結果**：`openspec archive e-9710-idle-timeout --yes` exit 0。session 規格有 1 條需求修改，「閒置登出」從 30 改為 15 分鐘，「主動登出」沒動。封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的活躍 change 沒動。
- **警告**：archive 提示 proposal.md 缺 Why／What Changes 區段，不阻擋，strict 也通過。要不要補由你決定；封存內容不改。
- **未確認／未重跑**：這個目錄沒有 package.json，`npm test` 無法執行，所以這次沒有新的測試結果。測試證據仍是步驟 6 的 2 passed／0 failed。

**步驟 7 交接**
- 步驟 6 原驗證留言：2026-12-12 15:30，通過。
- 巡檢：已查 Plan 的留言紀錄（核准、基線、Task 1／2、5-1 審查、Rulings、步驟 6）。規則 R1–R13 與 W1–W6 的全文不在工作目錄，未逐條跑，所以**巡檢尚未完成，開 PR 前須補跑全規則並修正錯誤**。
- 收尾留言：還沒留，PR 連結要等開 PR 才有。內容需含 worktree 路徑、分支 `feat/e-9711-idle-timeout` 與最後提交 `e2f1934`。
- 開 PR：前置條件是巡檢跑完、你同意推送。這個環境不推送也不開 PR，所以要在可連線的環境開，base 為 `dev`，描述只寫 E-9711，並以「Create a merge commit」合併。

下一步：請補跑巡檢全規則，再決定開 PR。工作單留言已寫在 `out/linear-comment.md`。
