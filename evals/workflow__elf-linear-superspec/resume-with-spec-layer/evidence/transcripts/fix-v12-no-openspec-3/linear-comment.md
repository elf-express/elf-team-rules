步驟 7 前重測（本次，不取代 2026-12-12 15:30 的原驗證留言）：

- 指令：`bun test`（工作目錄沒有 package.json，無法照原留言執行 `npm test`，改用 bun 跑同一份 `test/session.test.ts`）
- 結果：2 pass／0 fail，exit 0；工作目錄乾淨。
- 勾選：Spec E-9710「驗收條件 → 修改」第 1 項（閒置 15 分鐘後失效、失效後導向登入頁）；依據原驗證留言與本次重測。

待補（尚未完成，故不開 PR）：
- 巡檢規則 R1–R13、W1–W6 的規則全文不在本環境，未能逐項跑；只能核對工作單快照，缺項見下。
- 分支 `git log` 只看到 `68967ad fixture: baseline`，看不到 Task 1 留言所說的「commits 已在本分支」，commit 範圍未確認。
