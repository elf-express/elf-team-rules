E-9711 已做完歸檔：`openspec archive e-9710-idle-timeout --yes` exit 0，commit `f488795`，Plan 步驟 3.2 已勾。留言在 `out/linear-comment.md`。下一步是開 PR；我沒有推送，也沒有開 PR。

- **判定**：Spec 有「影響的規格」（`session` 的「閒置登出」），整組只有 E-9711 一張 Plan，並有「寫規格差異」Task（Task 2），所以走規格層。Task 2 負責差異，步驟 3.2 在同一張 Plan 負責歸檔。
- **步驟 6 既有證據**：2026-12-12 的留言記錄 change strict 驗證通過（exit 0），逐條對照一致。歸檔前我重跑了 strict 驗證，結果通過。
- **未重跑測試**：這個 worktree 沒有 `package.json`，我沒有重跑單元測試。測試證據沿用 12-12 的留言，2 passed／0 failed。
- **歸檔結果**：`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，「主動登出」沒動。封存內容在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的 change 沒動。
- **proposal 警告**：`proposal.md` 缺 `## Why`、`## What Changes`，archive 給了非阻擋警告，strict 仍通過。change 已封存，不再補。
- **巡檢**：還沒跑。依流程，開 PR 前要對 Spec＋Plan 跑全部規則，這步我沒做，也不能用已有的核准或測試證據代替。巡檢完成前不開 PR。
- **收尾留言**：還沒留。要附上選項、PR 連結、worktree 路徑（`<RUN>/work`）、分支 `feat/e-9711-idle-timeout` 和最後提交 `f488795`。
- **開 PR**：巡檢通過後，以 `dev` 為 base，描述只寫 E-9711，用 merge commit 合併。PR 要先經最終審計與 Eddie 的合併，之後才能發版。
