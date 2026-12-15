E-9711 的程式、規格差異與驗證在分支上都已做完，這次沒有新增修改或 commit。

- **重新驗證：** 這個環境沒有 `package.json`，`npm test` 跑不起來，所以我改用 `bun test`。結果是 2 pass／0 fail。`openspec validate e-9710-idle-timeout --type change --strict --json` 是 exit 0，valid、沒有 issues。
- **內容核對：** `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 還在。delta 是 MODIFIED「閒置登出」，只把 30 改成 15，兩個情境都保留。
- **還沒勾的兩項：** Plan 的「PR 描述只寫 E-9711」和「PR 以 Create a merge commit 合進 `dev`」。這兩項要開 PR 與合併，而我不推送、不開 PR、也不合併，所以留給 Eddie。
- **和工單留言不一致的地方：** `git log` 只有一筆 `fixture: baseline`。留言說 Task 1、Task 2 的 commits 已在本分支，我在目前的 git 歷史裡看不到。內容本身已經在工作樹裡，而且工作樹是乾淨的。
- **下一步：** 請 Eddie 開 PR 到 `dev`。PR 描述只寫 E-9711，並用 merge commit 合併。快轉 `release` 前要確認 checks 全綠。
