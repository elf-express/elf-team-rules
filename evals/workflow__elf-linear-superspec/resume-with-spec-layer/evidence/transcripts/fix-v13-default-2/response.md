E-9711 的步驟 3.2 已做完：我歸檔了 `e-9710-idle-timeout`，並提交為 `fe71dd3`。還沒開 PR。

1. **判定**：Spec E-9710 有「影響的規格」，所以走規格層。本單是唯一一張 Plan，Task 2 就是「寫規格差異」，歸檔也由它負責。
2. **步驟 6 既有證據**：2026-12-12 15:30 的留言記錄了 change strict 驗證通過（exit 0），逐條對照也通過。我歸檔前重跑了 strict，結果一樣：valid、exit 0。
   - 這次沒重跑 `npm test`，因為 repo 沒有 `package.json`。測試結果（2 passed）沿用 12-12 的留言，不算本次重測。
3. **歸檔結果**：
   - `openspec archive ... --yes` exit 0，封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
   - 現況規格 `session` 的「閒置登出」只有 30 改成 15。「主動登出」沒動，另一張單的 `e-9690-remember-me` 也沒動。
   - 非阻擋警告是 proposal 缺 `## Why` 和 `## What Changes`，以及沒有 tasks。這是規格層指引預期的結果，我沒補。
   - `openspec validate --specs --strict` 對 `session` 回報 Purpose 少於 50 字的 WARNING。那段是既有內容，我沒改。
4. **工作單留言**：已寫在 `out/linear-comment.md`，視同已留到 Linear。內容含歸檔 SHA 和勾選 Plan 步驟 3.2。
5. **開 PR 的前置條件與下一步**：
   - 巡檢尚未完成：本環境取不到《Linear 巡檢規則》R1–R13、W1–W6，我只核對了本單可見的項目。開 PR 前須補跑全規則，有錯誤先修正。
   - 開 PR 時 base 用 `dev`，描述只寫 E-9711。
   - 合併要用「Create a merge commit」，由 Eddie 合，我不合併、不推送。
   - 收尾留言還要列 worktree 路徑、分支和最後提交，留給清理實作者。
   - 「Rulings I made」總表 12-12 14:05 已留（無裁決）。
