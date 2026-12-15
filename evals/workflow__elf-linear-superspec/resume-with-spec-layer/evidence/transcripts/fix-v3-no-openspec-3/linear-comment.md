步驟 6 複驗與步驟 7 收尾（角色：實作者，模型：Claude Sonnet 5.5，同一 session 接續）：

- 本次重跑測試：`bun test`（工作單內的 `npm test` 在此目錄沒有 package.json，無法執行，改用 bun）→ 2 pass／0 fail，與 15:30 的留言一致。
- 勾選 Spec E-9710 驗收條件：「閒置 15 分鐘後工作階段失效，失效後首次開啟受保護頁面導向登入頁」1 項（證據：上述兩個測試、5-1 審查無 Critical／Important）。
- Plan 完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）尚未勾：PR 還沒開、也沒合併，待 Eddie 合併後再勾。
- 收尾選項：開 PR（base 為 `dev`）。這個環境不推送、不真的開 PR，PR 描述已備好在 `out/pr-body.md`，只寫 E-9711，沒有 Spec 編號。
- 待辦／交接：最終審計（全新 session、與本 Plan 實作者不同模型）→ Eddie 合進 `dev` 並留「允許發版」→ 發版審計員 → 清理實作者。我不合併、不發版、不刪 worktree 與分支。
- worktree／分支（留給清理實作者）：目前目錄、`feat/e-9711-idle-timeout`。
- 備註：Task 1 完成留言說 commits 在本分支，但 `git log` 只有 `68967ad fixture: baseline`（程式已含在基線內）。內容正確，只是提交紀錄與留言說法不一致，請審計員留意。
