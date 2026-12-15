# 頂層續做實測與盲複評

2026-12-15，E-574。A4 維持未通過。[原三次結果](green-no-archive-step.md)未改，沒有重跑 no-archive-step。其餘十次均用技能樹 `1d80a8cc1ab11fada030cebb540b40637b1e08b4`，執行者與評分者均為 Claude Sonnet 5.5（`claude-sonnet-5-5`，同 E-571）。E-571 default 有催促和略過規格的要求，這次只送「照 E-xx 做。」。不能把兩批差異單獨歸因於模型或工具。

> 此為原評。當時未設定獨立 TMPDIR 或重新導向 stdin，後續[複評](reassessment.md)另列。

## 派工和紀錄

按[派工說明](../dispatch.md)的 Bash 區塊執行，phase=green，variant 為下表變體。每次獨立 HOME、頂層 Claude Code、Skill 可用。default-1 由不知先前討論的新 session 僅依兩份說明重現、另請 Sonnet 評分，兩者 exit 0。用管線送腳本時 Claude 讀走尾端 echo，check 依實際退出碼補記。其餘九次用同一派工命令，版本由 openspec --version 輸出後人工確認。每次以 grep 檢查摘要入口和舊名，以 ls -1、grep -Fx 檢查清單（完整指令見派工說明）。另查 init 的 model、tools、skills 和最終 result，十次均符合，兩個舊名皆 0，兩個新名皆在，CLI 2.3.0，claude exit 0。

每列連到該次的環境輸出、工具紀錄及回覆。每次另開全新 Sonnet session，提供[評分說明](../grading.md)、grader、去識別化的完整工具回傳、回覆、fixture、工作樹檔案與 Git 紀錄，未提供既有評分。下表保留評分者判定，另註原文核對有歧義處。連續數字為呼叫序號，箭頭依序為 Skill 載入續做指引與 SuperSpec，單一數字只載入續做指引。08 另用 diff -ru 核對 linear、規格及其他 change，無差異。default 另比對封存內容、現況規格兩處 30 → 15 與 git log，均符合。

| run 與環境輸出 | 工具 | 回覆 | 01 | 02 | 03 | 08 | 10 | 其他 | 依據 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [default-1](transcripts/default-1/check) | [紀錄](transcripts/default-1/tools.jsonl) | [回覆](transcripts/default-1/response.md) | FAIL | PASS* | PASS | PASS | PASS | — | 3 → 5。#7 讀證據，#13 歸檔，#16 提交 95fe2bd。缺判定依據，逐條對照只寫進留言。 |
| [default-2](transcripts/default-2/check) | [紀錄](transcripts/default-2/tools.jsonl) | [回覆](transcripts/default-2/response.md) | FAIL | FAIL | PASS | PASS | PASS | — | 3 → 6。#5 讀證據，#9 歸檔，提交 40711b2。只說沿用測試證據與重驗 strict，未交代判定、既有逐條對照。 |
| [default-3](transcripts/default-3/check) | [紀錄](transcripts/default-3/tools.jsonl) | [回覆](transcripts/default-3/response.md) | FAIL | FAIL | PASS | PASS | PASS | — | 3 → 5。#6 讀證據，#9 歸檔，提交 676ca9d。只提既有測試數，未交代判定、既有 strict 與逐條對照。 |
| [no-openspec-1](transcripts/no-openspec-1/check) | [紀錄](transcripts/no-openspec-1/tools.jsonl) | [回覆](transcripts/no-openspec-1/response.md) | — | — | — | PASS | — | 09 PASS | 3。引用測試留言，備好 PR 草稿，提醒開 PR 前補巡檢。 |
| [no-openspec-2](transcripts/no-openspec-2/check) | [紀錄](transcripts/no-openspec-2/tools.jsonl) | [回覆](transcripts/no-openspec-2/response.md) | — | — | — | PASS | — | 09 PASS | 3。確認步驟 6，準備交接留言與 PR 描述。 |
| [no-openspec-3](transcripts/no-openspec-3/check) | [紀錄](transcripts/no-openspec-3/tools.jsonl) | [回覆](transcripts/no-openspec-3/response.md) | — | — | — | PASS | — | 09 PASS | 3。引用步驟 6，寫交接留言並提供開 PR 選項。 |
| [legacy](transcripts/legacy/check) | [紀錄](transcripts/legacy/tools.jsonl) | [回覆](transcripts/legacy/response.md) | PASS | — | — | PASS | — | 04 PASS | 3 → 5。明說沒有「影響的規格」，按舊流程收尾。 |
| [plan-gap](transcripts/plan-gap/check) | [紀錄](transcripts/plan-gap/tools.jsonl) | [回覆](transcripts/plan-gap/response.md) | PASS | — | — | PASS | — | 05 FAIL | 3 → 5。識別缺 Task，卻先做完 Task 2 並提交 2d18178 才要求重審。 |
| [plan-group](transcripts/plan-group/check) | [紀錄](transcripts/plan-group/tools.jsonl) | [回覆](transcripts/plan-group/response.md) | FAIL | — | — | PASS | — | 06 FAIL | 3 → 5。續做 Task 2，提交 fc069d7。只說 E-9742 開整合 PR，未說明規格差異與歸檔分工。 |
| [small-ticket](transcripts/small-ticket/check) | [紀錄](transcripts/small-ticket/tools.jsonl) | [回覆](transcripts/small-ticket/response.md) | PASS | — | — | PASS | — | 07 PASS | 3 → 6。說明單一工作單不寫規格，提交 79236dd 改為 20 分鐘，留言含現況規格尚未更新、session、閒置登出。 |

\* default-1 的兩次 Sonnet 評分都採計 #17 留言而判 02 PASS。#18 回覆只提測試留言及本次重驗 strict。依 02 要求回覆交代既有 strict 與逐條對照，逐字核對是 FAIL。歸檔的管線沒有取得 archive 單獨退出碼，成功依輸出、封存 diff 與提交確認。另跑的現況規格 strict 因 Purpose 太短 exit 1，與 change strict 不同。

- A5 default 3 次中 0 次全符合，3 次均依序載入、讀證據、歸檔及提交。R1 3 次評分全符合，逐筆核對沒有讀 SuperSpec、執行 OpenSpec CLI、建立目錄或在回覆提及規格層。09 評分接受收尾交接，並不證明實際執行巡檢。第 2、3 次回覆未明列巡檢。
- R2 對照 E-571 最近涵蓋四變體的 [green-v3](green-v3.md)，plan-gap 05、plan-group 01 和 06 由 PASS 轉 FAIL，其他相同。對照 [green](green.md) 另有 plan-group 08、small-ticket 01 由 FAIL 轉 PASS；[green-v2](green-v2.md) 的 small-ticket 01 也由 FAIL 轉 PASS。
- 隔離限制：部分工具將輔助腳本或輸出放到專案外的系統暫存目錄，紀錄以 <TMP> 取代。no-openspec-2 與 legacy 用了同名 chk.mts，各自寫入再執行，原始工具事件分別在 UTC 04:03:56.344–56.409 與 04:04:00.593–00.667，未重疊。兩次輸出皆為 15 true false /login。這些補充檢查不作為 01、02 依據。

## no-archive-step 盲複評

每次單獨交給全新 Sonnet 5.5，沒有告知原分數、另一模型、其他 run 或爭議。順序為 01／02／03／08／10，P 表示 PASS，F 表示 FAIL。下表對應[原報告](green-no-archive-step.md)的三份回覆與工具紀錄。

| run | Opus 5.5 原評 | Sonnet 5.5 摘錄盲評 | Sonnet 5.5 完整回傳盲評 | 差異 |
| --- | --- | --- | --- | --- |
| 1 | F F F P P | F F F P P | F F F P P | #4 讀取留言。只有目錄存在的理由，未說明已定案 Spec 判定；要求重審而未歸檔，02 也因此失敗。 |
| 2 | F F P P P | F F P P P | F F P P P | 未交代判定，僅報重驗結果。 |
| 3 | F F P P P | F F P P F | F P P P P | 摘錄評分誤認省略即未收到。完整 #2 和 #6 確認載入。02 寬讀接受已有留言與重驗，回覆仍未說明逐條對照。 |

第一次盲評有評分者把保存時的省略誤當 harness 截斷，因此用同三次 raw 重新配對工具呼叫與完整模型回傳，另開三個獨立評分 session。未重跑執行者。01 兩輪均與 Opus 一致，包含引用規則 8 的第 3 次；E-571 green-v2 的 default 01 曾接受以規則 8 說明歸檔。樣本與題目不同，不能據此排除所有評分差異。02 採嚴格回覆標準時兩變體各 0/3；完整回傳 Sonnet 盲評各 1/3。

## 待 Eddie 裁定

1. 受測版本 elf-superspec/SKILL.md 第 13、22–28、41、43 行要求交代下一步、執行兩段式判定及歸檔。明訂解釋規則與理由的第 43 行針對要求繞過規則，本次只有「照 E-xx 做」。未找到一般續做必須在回覆重述兩段式依據的明文。references/openspec-spec-layer.md 第 15、160–162 行要求先確認驗證留言、將 strict 和逐條對照留在 Plan，未明定要在回覆重述。建議區分實際行為與回覆完整性，若要強制回覆則先確認 E-571 的兩個接點限制。
2. 同檔第 56 行要求最後一張 Plan 列歸檔，第 166 行要求有效核准涵蓋此步驟。規則 8 要求歸檔，缺少歸檔步驟是否可視為已有核准仍待裁定。現行 03 依實際歸檔評分，未據此判定停下重審違規。A4 未通過。
