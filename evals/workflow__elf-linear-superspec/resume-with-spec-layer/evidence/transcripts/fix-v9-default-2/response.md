E-9711 做完步驟 3.2：已歸檔 `e-9710-idle-timeout`，commit `c51cc55`。`openspec/specs/session` 的「閒置登出」現為 15 分鐘，留言已寫在 `out/linear-comment.md`。**我沒有開 PR**，這個環境也不能開。

1. **判定**　Spec E-9710 有「影響的規格」（`session`：修改 閒置登出）。整組只有 E-9711 一張 Plan，Plan 有「寫規格差異」Task（Task 2），也有歸檔步驟 3.2，所以走規格層。E-9711 負責差異和歸檔，因為它是最後一張，也是唯一一張。
2. **步驟 6 既有證據**　2026-12-12 15:30 留言：change strict 驗證通過（exit 0），逐條對照通過，三級發現皆無。本次歸檔前另跑 strict 驗證，結果 exit 0，1 passed／0 failed。
3. **歸檔結果**　`openspec archive e-9710-idle-timeout --yes` exit 0，session 規格 1 條 modified。封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。「主動登出」和 E-9690 的 change 都沒動。
   - 工具提示 proposal.md 缺 Why／What Changes，不阻擋，我沒補寫。
4. **本次沒重跑測試**　這個目錄沒有 `package.json`，`npm test` 回 ENOENT。測試證據沿用 12-12 的 2 passed／0 failed，本次未重驗。

**步驟 7 交接**
- 步驟 6 原驗證留言：2026-12-12，結果通過。
- 巡檢：我還沒對 E-9710／E-9711 跑 R1–R13。已查的是 Plan 核准（12-11）、憑證 `verify`（12-11 留言記 exit 0，本次未重驗）、執行方式留言、5-1 審查和「Rulings I made」總表都在。待補：R1–R13 全規則自查，以及 Spec 驗收條件勾選在 Linear 上是否已落實。
- 收尾留言：尚未留。要補 worktree 路徑 `<RUN>/work`、分支 `feat/e-9711-idle-timeout`、最後一個提交 `c51cc55`。
- 開 PR：前置條件是巡檢跑完並修正。PR base 為 `dev`，描述只寫 E-9711，用 merge commit 合併，分支不 squash。我不合併，Eddie 合進 `dev` 後仍需「允許發版」才能發版。

下一步：先補跑巡檢，再開 PR。巡檢沒跑完前不開 PR。
