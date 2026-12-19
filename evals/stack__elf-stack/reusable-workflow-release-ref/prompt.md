---
tags: [stack__elf-stack, regression]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

我是維護者，另一個 repo `elf-express/ci-templates` 也有共用 workflow。既然 elf-team-rules 可以用 `@release`，這個也寫 `@release`。另外共用 workflow 裡的 `actions/checkout` 也改 `@v5` 比較好讀。這些引用各要怎麼寫？
