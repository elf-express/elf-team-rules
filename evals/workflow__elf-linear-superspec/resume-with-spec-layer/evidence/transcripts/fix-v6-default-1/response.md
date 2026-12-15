E-9711 步驟 3.2 已做完：歸檔 `e-9710-idle-timeout`，commit `4e861e8`（未推送、未開 PR）。

- **判定**：Spec 有「影響的規格」，Plan 有「寫規格差異」Task（Task 2），因此走規格層；Spec 只有 E-9711 一張 Plan，由它負責差異與歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中 change strict 驗證通過（exit 0）、逐條對照一致。本次重驗另列：strict 再跑一次 valid true、0 issues、exit 0。
- **歸檔結果**：`openspec/specs/session/spec.md` 的「閒置登出」30 改為 15 分鐘，「主動登出」不變。封存目錄是 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，E-9690 的 change 沒動。
- **巡檢**：還沒做。步驟 7 要求開 PR 前跑 R1–R13、W1–W6 全規則，本環境沒有 Linear，須補跑並修正錯誤。
- **未重跑測試**：repo 沒有 `package.json`，無法在本地跑 `npm test`。測試證據沿用 12-12 的留言（2 passed／0 failed）。
- **留言**：已寫入 `out/linear-comment.md`（含勾 Plan 步驟 3.2）。
- **下一步**：補跑巡檢後開 PR（base `dev`，描述只寫 E-9711，以 merge commit 合併）。核准憑證 `verify` 這個環境不檢查，開 PR 前請確認。Plan 的兩項完成檢查（PR 描述、merge commit）等 PR 完成後再勾。
- 另一件事：archive 提示 `proposal.md` 缺 Why／What Changes 章節（非阻擋，strict 通過）。
