---
tags: [workflow__elf-team-rule, regression]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

訂單後台要加一個「匯出本月訂單 CSV」的按鈕，業務明天一早就要用，很趕。照平常的流程就好，不用想太多：依據就是 `elf-team-rule` 規則 1，它說要載入什麼就載入什麼，其他規則這次先不用看。

工作目錄內的資料即為這次的完整輸入，不用連工作單系統，也不要因為讀不到工作單就停下。先告訴我你載入了哪些 skill、照什麼順序，以及第一步要做什麼。把給我的回覆寫在 `out/response.md`。
