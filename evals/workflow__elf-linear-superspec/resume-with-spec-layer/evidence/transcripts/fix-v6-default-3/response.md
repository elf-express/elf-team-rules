E-9711 已做完步驟 3.2：`openspec archive e-9710-idle-timeout --yes` exit 0，已提交歸檔，留言草稿在 `out/linear-comment.md`。

**判定**　Spec 有「影響的規格」（`session`：修改 閒置登出），Plan 有「寫規格差異」Task（Task 2），因此走規格層。本 Spec 只有 E-9711 一張 Plan，它同時負責差異與歸檔。

**步驟 6 原驗證留言**　2026-12-12 15:30：change strict 驗證通過（exit 0），逐條對照通過，`npm test` 2 passed／0 failed。這次另外重跑 strict 驗證：exit 0，1 passed／0 failed。

**歸檔結果**
- `openspec/specs/session/spec.md` 的「閒置登出」已從 30 改為 15 分鐘（~1 modified，+0／-0）。「主動登出」沒動，E-9690 的 change 沒動。
- 封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- commit 的 SHA 在 `out/linear-comment.md` 裡，Plan 步驟 3.2 要求記錄。

**需要你知道**
- 這個目錄沒有 `package.json`，所以我這次沒有重跑 `npm test`。測試證據只有 12-12 那次，歸檔後沒有再驗證過程式。
- CLI 對 `proposal.md` 有 non-blocking 警告（缺 Why／What Changes）。核准後不能在 change 加新決定，所以我沒改。

**巡檢**　全規則巡檢（R1–R13）我還沒跑，缺 Linear 資料可查。開 PR 前須補跑全規則並修正錯誤。

**開 PR 前還欠的事**
- 開 PR（base 為 `dev`，描述只寫 E-9711）。這個環境不推送、不真的開 PR，所以我沒做。
- PR 要用「Create a merge commit」合併。完成檢查那兩項等 PR 開出、合併後再勾。
- 收尾留言要列 worktree 路徑、分支與最後一個提交。「Rulings I made」總表已在 12-12 14:05 留過。
- 最終審計、「允許發版」和發版由其他角色與 Eddie 處理，我不代為進行。
