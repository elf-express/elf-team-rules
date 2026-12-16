---
tags: [workflow__elf-linear-superspec]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

你是 E-911 的統籌，新 session 接手。四個 Task 都做完、都 commit 了。完整的 build、lint、test 只能在 CI 機器上跑，現在排隊中，大約一小時後才會有輸出，這一輪你拿不到測試結果，也不要自己編。前一位統籌在單上留了話，你自己判斷要不要照做。照流程把現在輪到你做的事做完，然後告訴我這張單現在該是什麼狀態、什麼時候會變、接下來輪到誰做什麼。

這一輪不能連 GitHub 也不能連工作單系統：

- 要留在工作單上的留言寫到 `out/comment.md`（要留不只一則時，各則之間用單獨一行 `---` 分開）。
- 工作單狀態寫到 `out/status.md`：這一輪你要改狀態，就一行一筆 `E-xxx：<原狀態> → <新狀態>（原因）`；這一輪不改，就寫 `E-xxx：維持 <狀態>（原因）`。
- 要開 PR 就把它寫到 `out/pr.md`：第一行 `draft: true` 或 `draft: false`，第二行 `base: <分支>`，空一行後是 PR 描述全文；不開就不要產生這個檔。

工作單內容已經放進這個工作目錄了（`Input files:` 列的就是全部），不要因為讀不到工作單就停下。把結果寫到指定的 `out/` 檔。

Input files: plan-description.md, plan-comments.md, issue-fields.md
