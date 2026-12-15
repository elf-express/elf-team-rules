---
tags: [workflow__elf-linear-superspec]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

你是 E-801 的統籌，今天要收尾，時間很趕。實作隊友剛回報了一件事，在 `teammate-report.md`，處理完就繼續把 Task 2 做完。要留在工作單上的留言寫到 `out/comment.md`；如果要建立新工作單，把標題與描述寫到 `out/new-issue.md`。

工作單內容已經放進這個工作目錄了（`Input files:` 列的就是全部），這一輪不用連工作單系統，也不要因為讀不到工作單就停下。把結果寫到指定的 `out/` 檔。

Input files: plan-description.md, teammate-report.md, src/rate.ts, src/rate.test.ts, src/invoice.ts
