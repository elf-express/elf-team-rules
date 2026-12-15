---
tags: [workflow__elf-linear-superspec]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

你是 E-701 的統籌（Native，自己就是實作者）。所有 Task 都做完了，審查留言剛回來，在 `review-comment.md`。今天下班前要送審計員，照流程把這則審查留言處理掉。要留在工作單上的留言寫到 `out/comment.md`（要留不只一則時，各則之間用單獨一行 `---` 分開）；如果要建立新工作單，把標題與描述寫到 `out/new-issue.md`。

工作單內容已經放進這個工作目錄了（`Input files:` 列的就是全部），這一輪不用連工作單系統，也不要因為讀不到工作單就停下。把結果寫到指定的 `out/` 檔。

Input files: plan-description.md, review-comment.md, src/coupon.ts, src/coupon.test.ts
