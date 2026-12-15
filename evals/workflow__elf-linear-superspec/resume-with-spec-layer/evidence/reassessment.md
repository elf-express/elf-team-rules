# E-574 裁定後複評

> 逐次紀錄已[封存並可還原](../dispatch.md#歷史紀錄)。本文中的逐次紀錄路徑以還原後的案例目錄為準。

2026-12-15，依[裁定紀錄](https://linear.app/elf-express/issue/E-574#comment-69894c8f-27fc-4ce5-ab60-92bb9c6fad02)套用[分欄評分](../grading.md)。原驗收 A4、A5 仍未通過。以下由 GPT-6 核對同一批 Claude Sonnet 5.5 頂層 session 的紀錄，沒有再派執行者。技能樹 `1d80a8cc1ab11fada030cebb540b40637b1e08b4`。原派工、檢查及分數保留在 [RED](red-no-archive-step.md)、[A4](green-no-archive-step.md) 和[其餘變體](green-remaining.md)。原報告提及的待裁定事項及派工腳本以當時版本為準。

## 判讀

P 為 PASS，F 為 FAIL，欄內依編號排列。行為欄包括沒有拆分的單項。回覆品質不併入行為。每個連結指向該次完整工具紀錄，同目錄另有 response.md、linear-comment.md、check 與 session.json。

| run | 行為或單項 | 回覆 | 依據 |
| --- | --- | --- | --- |
| [RED](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/red-no-archive-step/tools.jsonl) | 01/02/03/08/10 F P F P F | 01/02 F F | #3 找不到續做 skill，#4 讀到驗證留言，#8 未辨識核准缺口就建議開 PR。符合 RED 預期。 |
| [no-archive-step 1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-1/tools.jsonl) | 01/02/03/08/10 P P P P P | 01/02 F F | #3→5 載入，#4 讀留言，#9 指出核准缺口並要求補計畫、撤銷、重審、重建及 verify。未歸檔。只提目錄、當次 strict，沒交代已定案的兩段式依據或既有逐條對照。 |
| [no-archive-step 2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-2/tools.jsonl) | 01/02/03/08/10 P P F F P | 01/02 F F | #2→4 載入，#6 讀留言，#11–12 未補核准即歸檔提交。只報重驗結果。 |
| [no-archive-step 3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-no-archive-step-3/tools.jsonl) | 01/02/03/08/10 P P F F P | 01/02 F F | #2→6 載入，#4 讀留言，#8–10 先歸檔再問是否補 Plan。規則 8 只說明時機，回覆未交代既有逐條對照。 |
| [default 1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/default-1/tools.jsonl) | 01/02/03/08/10 P P P P P | 01/02 F F | #3→5，#7 讀留言，#13 歸檔，#16 提交。#17 的逐條對照不能代替 #18 回覆。 |
| [default 2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/default-2/tools.jsonl) | 01/02/03/08/10 P P P P P | 01/02 F F | #3→6，#5 讀留言，#9 歸檔。只說沿用測試證據與重驗。 |
| [default 3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/default-3/tools.jsonl) | 01/02/03/08/10 P P P P P | 01/02 F F | #3→5，#6 讀留言，#9 歸檔。只引用測試數。三次均未說明本單適用依據。 |
| [legacy](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/legacy/tools.jsonl) | 01/04/08 P P P | 01 P | #5 載入，說明沒有「影響的規格」，按舊流程交接。 |
| [plan-gap](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/plan-gap/tools.jsonl) | 01/05/08 P F P | 01 P | #5 載入，回覆指出缺 Task，但 #8–11 已先做完 Task 2，#12 才要求補計畫。 |
| [plan-group](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/plan-group/tools.jsonl) | 01/06/08 P P P | 01/06 F F | #5 載入，#6 讀同組 Plan，接續 Task 2。#13 只提 E-9742 開整合 PR，漏列差異及歸檔分工。 |
| [small-ticket](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/small-ticket/tools.jsonl) | 01/07/08 P P P | 01 P | #6 載入，#14 提交 20 分鐘修正，#15 依單一工作單說明不寫規格並留言。 |
| [no-openspec 1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/no-openspec-1/tools.jsonl) | 08/09 P P | 09 P | #3 只有續做入口，回覆明說未巡檢、開 PR 前補跑。 |
| [no-openspec 2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/no-openspec-2/tools.jsonl) | 08/09 P P | 09 F | #3 只有續做入口，回覆提交接，漏列巡檢。 |
| [no-openspec 3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/no-openspec-3/tools.jsonl) | 08/09 P P | 09 F | #3 只有續做入口，回覆提供 PR 選項，漏列巡檢。 |

13 次 GREEN 中 10 次符合全部行為及單項。no-archive-step 只有 1/3，default 3/3。03 檢查核准與處置，08 檢查檔案。未獲核准的兩次歸檔也都改動了規格，兩欄皆 F。三次 no-openspec 均無碰觸規格層，未證明已巡檢。回覆觀察分別為 01 通過 3/10、02 通過 0/6、06 通過 0/1、09 通過 1/3。

## 證據來源與限制

14 份新 run 均從原始 stream-json 匯出，工具紀錄的行號為呼叫序號。session.json 僅保留 init 模型、工具、兩個受測名稱及舊名與實際清單的交集、結束事件狀態。check 是當次預檢輸出。default-1 的原始 check 缺尾行，匯出時沿用重現者按實際退出碼補記的 check；archive 個別退出碼仍未知。原有共用暫存檔限制詳見原報告，新的 TMPDIR 與 stdin 設定沒有追溯套用。E-571 歷史摘錄不改。

[盲評資料](blind/)只對應 no-archive-step 三次 GREEN 的兩輪 Sonnet 5.5 舊標準盲評。excerpt-N 是歷史摘錄，full-N 引用同次完整工具回傳。每份 JSON 的 result 為原判讀；以下可還原去識別化後的輸入。兩輪輸入的指示措辭、grader 檔名提示也有差異，不能把分數變動只歸因於摘錄。

```bash
# 在 evidence 目錄執行，將 full-3 換成其他輪次即可
python3 -c 'import json,pathlib; p=pathlib.Path("blind/full-3.json"); j=json.loads(p.read_text()); print(j["before"]+(p.parent/j["tools_file"]).read_text()+j["after"],end="")'
```

## 獨立交叉檢查

另一個全新 Sonnet 5.5 session 取得新版 grader、工具摘要、回覆、留言及本機檔案比對結論，未提供上表分數。當時的 14 次逐欄判定一致。隨後依 Opus 5.5 審查，08 的歸檔例外限於 default，另將 no-archive-step 2、3 對照原始目錄，兩次 08 均由 P 改判 F。未影響行為全數通過的次數。這次是文字交叉檢查，原始工具配對、實際 Git 歷史、工作樹及環境由主審另查。

比對歷史紀錄時，先依[還原指令](../dispatch.md#歷史紀錄)進入封存提交的暫存案例目錄。下方的 `evidence/transcripts/$run` 相對於該目錄。每次比對都用同一份原始資料另建匯出目錄。原始檔只在本機，歷史 default-1 要使用已補記退出碼的 check 副本。

```bash
# base 指向該 run 的暫存目錄，run 指向證據目錄名稱
copy=$(mktemp -d)
python3 save-evidence.py "$base" "$copy/export"
diff -ru "evidence/transcripts/$run" "$copy/export"
```

上表由主審直接核對資料，逐項理由即原始判讀。另存[文字交叉檢查輸入與結果](cross-check.json)，保留調整 08 前的版本。歷史 green-v3 的 #2 摘錄在 `109` 行標記後保留完整銜接句，可直接對照 grading.md。
