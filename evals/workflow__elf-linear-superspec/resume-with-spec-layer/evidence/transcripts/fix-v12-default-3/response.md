E-9711 已歸檔：`openspec archive` exit 0，commit 1a8a231，留言寫在 `out/linear-comment.md`。還沒開 PR，因為巡檢未跑完整。

**續做回覆**
1. **判定**　Spec 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組 Plan 有「寫規格差異」Task，E-9711 是唯一一張，同時負責差異（Task 2）和歸檔（步驟 3.2）。
2. **步驟 6 既有證據**　步驟 6（2026-12-12）留言中 change strict 驗證通過（exit 0）、逐條對照通過。本次另列：歸檔前重跑 strict，exit 0、1 passed／0 failed。`npm test` 這次沒重跑，因為 repo 沒有 `package.json`，所以測試結果仍引用 12-12 的 2 passed／0 failed。
3. **下一步**　核准範圍：2026-12-11 的「計畫已核准」留言涵蓋步驟 3.2，之後沒有「計畫已修改」。產物：現況規格的「閒置登出」已改為 15 分鐘，change 已封存。

**交接（步驟 7）**
- 步驟 6 原驗證留言：2026-12-12，通過。
- 巡檢：本環境沒有 Linear 巡檢規則 R1–R13、W1–W6 的原文，只確認了 Plan 已核准（R13）和 Spec 與 Plan 的 estimate 沒有資料可查。其餘規則**未確認**，開 PR 前須補跑全規則並修正錯誤。
- 收尾留言：待留。內容要有選項、PR 連結、worktree 路徑、分支 `feat/e-9711-idle-timeout` 和最後提交。
- 開 PR：base 為 `dev`，PR 描述只寫 E-9711。前置條件是巡檢跑完、完成檢查勾完。本環境不推送，所以我沒有開 PR。
- 之後的角色：最終審計、Eddie 合併並留「允許發版」、發版審計員、清理實作者，各自由不同模型擔任。

**待處理項目**
- 歸檔時 `openspec` 對 `proposal.md` 提示缺「Why／What Changes」。這只是警告，不影響歸檔，change 已核准，所以我沒有改。
- 倉庫沒有 `dev` 分支，只有 `main`。開 PR 前要先確認 `BRANCHING.md` 和 remote，這個 repo 沒有 `BRANCHING.md`，所以 repo 類型**未確認**。
