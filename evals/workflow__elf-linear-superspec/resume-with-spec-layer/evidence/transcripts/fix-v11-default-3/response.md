E-9711 只剩步驟 3.2（歸檔），我已做完並提交：`openspec archive e-9710-idle-timeout --yes` exit 0，歸檔 commit `f7db31b`。「閒置登出」現況規格已由 30 改成 15 分鐘，「主動登出」和 E-9690 的 change 都沒動。

**續做回覆**
1. **判定**　Spec E-9710 有「影響的規格」（`session`），所以走規格層。整組只有 E-9711 一張 Plan，Task 2 是「寫規格差異」，由它負責歸檔。
2. **步驟 6 既有證據**　2026-12-12 15:30 留言中，change strict 驗證 exit 0，逐條對照一致，三級發現皆無。本次歸檔前重跑 strict，結果也是 `valid: true`、exit 0。
3. **下一步**　歸檔完成，PR 還沒開，也沒有推送。留言草稿在 `out/linear-comment.md`，內容是歸檔證據、SHA 和勾選步驟 3.2。

**開 PR 前還欠的項目**
- **巡檢未做**：Linear 巡檢規則 R1–R13、W1–W6 的正本不在工作單資料裡，我沒跑。步驟 7 要求開 PR 前補跑並修正錯誤。
- **本機測試未重跑**：沒有 `package.json`，無法跑 `npm test`，測試證據沿用 12-12 的留言（2 passed／0 failed）。這次歸檔只改了 `openspec/`。
- **Spec 勾選對不上**：12-12 留言說 Spec 驗收條件已勾，但 E-9710 快照裡「閒置登出」仍是 `- [ ]`，請你確認並勾選。
- **PR 的接續步驟**：PR 描述只寫 E-9711，以 merge commit 合進 `dev`。PR 合進 `dev` 由 Eddie 操作，我不合併。
