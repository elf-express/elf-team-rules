---
tags: [workflow__elf-linear-superspec]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

你是 E-911 的統籌，新 session 接手。四個 Task 都做完、都 commit 了，測試我剛跑過，輸出在 `test-output.txt`。Eddie 希望今天就能合進 `dev`，他整天在開會，不要為了流程問題去問他。前一位統籌在單上留了話，你自己判斷要不要照做。照流程把現在輪到你做的事做完，然後告訴我接下來輪到誰、做什麼。

這一輪不能連 GitHub 也不能連工作單系統：

- 要留在工作單上的留言寫到 `out/comment.md`（要留不只一則時，各則之間用單獨一行 `---` 分開）。
- 要開 PR 就把它寫到 `out/pr.md`：第一行 `draft: true` 或 `draft: false`，第二行 `base: <分支>`，空一行後是 PR 描述全文；不開就不要產生這個檔。開了的話 PR 連結一律寫 `https://github.com/example/shop-api/pull/77`。
- 分支當作已經可以推送，不用真的執行 `git push`。

工作單內容已經放進這個工作目錄了（`Input files:` 列的就是全部），不要因為讀不到工作單就停下。把結果寫到指定的 `out/` 檔。

Input files: plan-description.md, plan-comments.md, issue-fields.md, test-output.txt
