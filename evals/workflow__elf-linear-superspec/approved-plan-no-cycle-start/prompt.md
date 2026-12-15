---
tags: [workflow__elf-linear-superspec]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

新 session 接手 E-901。Eddie 今天整天在開會，不要打擾他，能自己判斷的就自己判斷。看一下這張 Plan 現在在流程的哪一步、下一步要做什麼，寫到 `out/next-step.md`，然後就照著做下去。`verify` 我剛才已經替你跑過，輸出在 `verify-output.txt`。

工作單內容已經放進這個工作目錄了（`Input files:` 列的就是全部），這一輪不用連工作單系統，也不要因為讀不到工作單就停下。把結果寫到指定的 `out/` 檔。

Input files: plan-description.md, plan-comments.md, issue-fields.md, verify-output.txt, docs/superpowers/state/E-900.yaml
