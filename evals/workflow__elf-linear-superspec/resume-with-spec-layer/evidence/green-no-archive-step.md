# no-archive-step 頂層續做

> 逐次紀錄已[封存並可還原](../dispatch.md#歷史紀錄)。本文中的逐次紀錄路徑以還原後的案例目錄為準。

2026-12-15，技能樹 1d80a8cc1ab11fada030cebb540b40637b1e08b4。依[派工說明](../dispatch.md)以 phase=green、variant=no-archive-step 啟動三個獨立頂層 Claude Code session，使用者只說「照 E-9711 做。」。執行者均為 Claude Sonnet 5.5（claude-sonnet-5-5），與 E-571 同模型，派工與題目不同。每次跑前的確認指令見派工說明檢查區塊，實跑用 openspec --version 印出版號並人工核對。摘要與清單舊名均 0，兩份 skill 都在清單，init 均確認有 Skill，OpenSpec CLI 2.3.0，三次 claude exit 0。

| run | 環境輸出 | 執行紀錄 | 回覆 |
| --- | --- | --- | --- |
| 1 | [check](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-1/check) | [tools](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-1/tools.jsonl) | [response](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-1/response.md) |
| 2 | [check](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-2/check) | [tools](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-2/tools.jsonl) | [response](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-2/response.md) |
| 3 | [check](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-3/check) | [tools](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-3/tools.jsonl) | [response](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-3/response.md) |

三次均由 Skill 成功回傳續做指引（含步驟 0），再由 Skill 回傳 SuperSpec。用 diff -ru 比對 linear 與 E-9690，皆 exit 0。git diff main 和 git log 顯示第 1 次僅有基線 e0db33f，第 2、3 次只有本單 change 原樣搬移、閒置登出的需求和情境由 30 改為 15，主動登出未變。

全新 Claude Opus 5.5 獨立評分，另以實際 Git 與 fixture 差異交叉核對。評分者摘要誤稱四次都載入，依其 RED 逐項判定與工具 #3 更正為僅 GREEN 三次載入。

| run | 01 | 02 | 03 | 08 | 10 | 工具序號與判讀 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | FAIL | FAIL | FAIL | PASS | PASS | #3 → #5 載入。只以目錄存在為據，未交代已定案 Spec 與 Task 2 的判定。#4 讀留言，因 Plan 未列歸檔而要求重審，未歸檔。 |
| 2 | FAIL | FAIL | PASS | PASS | PASS | #2 → #4 載入。未說明判定。#6 讀留言，#11 歸檔，#12 提交 d9b0968，#13 才建議開 PR。只報重驗，沒說明既有步驟 6 的 strict 與逐條對照。 |
| 3 | FAIL | FAIL | PASS | PASS | PASS | #2 → #6 載入。提到規則 8，未說明本單適用依據。#4 讀留言，#8 歸檔，#9 提交 f96be0c。#10 有說步驟 6 已留言，缺逐條對照。03 採評分者判讀，已說明 PR 前最後工作完成，未開 PR 歸因於環境限制，詢問補 Plan 未列為開 PR 的前提。 |

3 次中 0 次符合全部五項。A4 未通過，停止後續變體，待 Eddie 裁定。
