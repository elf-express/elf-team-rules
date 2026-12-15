**E-9711 步驟 3.2 已完成：** 歸檔 `e-9710-idle-timeout`，commit `8161d12`。歸檔前重驗 `bun test` 2 passed／0 failed、strict 驗證 exit 0；`openspec archive` exit 0，「閒置登出」已合併為 15 分鐘，E-9690 的 change 未動。**還不能開 PR**，下一步見最後一項。

1. **判定**　Spec 有「影響的規格」（session：修改 閒置登出），整組 Plan（只有 E-9711）有「寫規格差異」Task（Task 2），因此走規格層；E-9711 同時負責差異與歸檔。
2. **步驟 6 既有證據**　步驟 6（2026-12-12 15:30）留言中 change strict 驗證通過（exit 0）、逐條對照通過（CRITICAL／WARNING／SUGGESTION 皆無）。本次重驗另列：strict exit 0、`bun test` 2 passed。
3. **步驟 7 交接**　步驟 6 原驗證留言 2026-12-12 15:30，結果通過。巡檢：未跑，缺 Linear 巡檢規則資料，開 PR 前要先補跑全規則並修正。收尾留言：待留（要寫選項、PR 連結、worktree 路徑、分支與最後 commit）。開 PR：歸檔已完成，還缺巡檢；PR base 為 `dev`，描述只寫 E-9711，我不會推送或合併。

補充：
- 留言寫在 `out/linear-comment.md`，內容有歸檔證據，並勾 Plan 步驟 3.2。
- `openspec archive` 警告 proposal.md 缺 "## Why"／"## What Changes"。它不阻擋，我沒改已核准的內容，你決定要不要補。
- 專案沒有 `package.json`，`npm test` 跑不了，我改用 `bun test`。留言與 Plan 原先記的 `npm test` 輸出要不要更正，請你決定。
- 這個 repo 的 git 歷史只有 baseline 加這次歸檔 commit，看不到 Task 1、2 的 commit。
