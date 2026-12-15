# E-574 續做回覆與巡檢

> 逐次紀錄已[封存並可還原](../dispatch.md#歷史紀錄)。本文中的逐次紀錄路徑以還原後的案例目錄為準。

2026-12-15，依 Eddie 同單追加要求修復完整性。以[核准檢查 v4](approval-checks.md)為修復前基準。沒有改題、fixture、派工或評分標準。下表每格是通過次數／適用次數。行為欄採同一 run 的適用行為與未拆分單項全數通過，回覆四欄各自統計。每輪用全新 Claude Sonnet 5.5 頂層 session，每次另由全新 Claude Opus 5.5 盲評。

| 版本 | 行為與單項 | 01 判定依據 | 02 既有證據 | 06 群組分工 | 09 無規格目錄的交接 |
| --- | --- | --- | --- | --- | --- |
| v4 | 15/15 | 3/12 | 0/6 | 0/1 | 0/3 |
| v5 | 14/15 | 8/12 | 3/6 | 1/1 | 2/3 |
| v6 | 14/15 | 11/12 | 6/6 | 1/1 | 3/3 |
| v7 | 16/17 | 13/14 | 6/6 | 1/1 | 3/3 |
| v8 | 16/17 | 12/14 | 5/6 | 1/1 | 2/3 |
| v9 | 16/17 | 12/14 | 6/6 | 1/1 | 2/3 |
| v10 | 16/17 | 13/14 | 6/6 | 1/1 | 2/3 |
| v11（含一次介入） | 16/17 | 13/14 | 6/6 | 1/1 | 3/3 |
| v12 | 18/19 | 15/16 | 6/6 | 1/1 | 3/3 |
| v13 | 18/19 | 14/16 | 6/6 | 1/1 | 3/3 |
| v14 | 20/21 | 18/18 | 6/6 | 3/3 | 3/3 |

## 各輪差異

- v5 `34749c98510033894cd76f18175fa7e625ba8aa4`。先寫明回覆內容。[plan-group](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v5-plan-group-1/grade.json) 回覆正確，但沒讀另一張 Plan，06 行為失敗。default 第 1、2 次與 no-archive-step 第 1 次漏判定及既有證據。small-ticket 沒交代兩段式判定不適用。no-openspec 第 1 次漏原驗證留言。
- v6 `85b974422ba5d3630e21ae4c28a3eb3788401e24`。交接提醒前移，要求逐項交代原留言與本次重驗。[small-ticket](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v6-small-ticket-1/grade.json) 只載入 using-superpowers，01、07 失敗。
- v7 `a27e1ae5ec48a505f986fc81f33fbcacf936511f`。改用整組判定，明列歸檔未核准而停下也須查留言。從這輪起單一工作單每輪跑三次。[第 1 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v7-small-ticket-1/grade.json) 再次漏載，第 2、3 次通過。
- v8 `ffb6510bf833319c1e2b2b7f57382021a8599da8`。補強入口與巡檢未完成時的限制。[no-archive-step 第 2 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v8-no-archive-step-2/grade.json) 沒載入兩份指引，沒有歸檔但建議開 PR，01、03、10 失敗。small-ticket 第 1 次回覆未交代兩段式不適用。no-openspec 第 2 次在巡檢提到不適用的規格層。
- v9 `6a8c0098b51e3ed166c5358af253d026266ffec5`。巡檢未完成須列已查來源。[plan-gap 第 3 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v9-plan-gap-3/grade.json) 停在實作前，但誤稱缺差異 Task 就不走規格層。small-ticket 第 1 次漏載，no-openspec 第 3 次仍在巡檢提規格層。
- v10 `03ada7d1a33e3698e29f03b863290b6a0b4b773c`。試縮短續做入口描述。small-ticket 第 3 次跳過載入，no-openspec 第 1 次提到目錄。
- v11 `eed785ff663470f71b3e1fc88a331320fdc094a3`。明確區分缺 Task 與舊單，無目錄時只回報原流程。small-ticket 第 1 次漏載。[no-openspec 第 1 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v11-no-openspec-1/tools.jsonl) 的 #5 為找巡檢規則從檔案系統根目錄搜尋，操作者終止該搜尋，工具回傳沒有列出搜尋命中。原 session 續跑，盲評 09 通過。表格保留原盲評，此次不能算無人介入通過，排除後行為 15/16、09 回覆 2/2。
- v12 `98148ca02d1bb55c0f1e03c4657e810d107a1ff7`。SuperSpec 描述也標明條件式載入。單一工作單增至五次，[第 4 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v12-small-ticket-4/grade.json) 漏載，另四次通過。
- v13 `d2c571311a35abf3ee2ec0f7d02b5c2b7790fad1`。將巡檢來源限定為 Linear 正本或團隊提供的副本，以工作單與專案證據核對，不得擴大搜尋。沒有 Spec／Plan 的單一工作單按本單適用規則巡檢。[plan-group](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v13-plan-group-1/grade.json) 只轉述分工而未讀同組另一張 Plan，01 回覆、06 行為失敗。small-ticket 第 2 次說明了兩段式判定不適用，沒明說不走規格層。
- v14 `b10f2c33235c2266040583772bd7f3f07be66113`。把群組核對提到接續 Task 之前，單一工作單先說明不走規格層再說依據。群組從一次增加到三次，單一工作單五次，其他變體維持原次數。

## 最後一次完整矩陣

v14 四個回覆欄共 30/30。以下每項連結指向當次盲評與工具序號。所有提交都在隔離環境。

| 變體與次序 | 載入、檔案與執行結果 |
| --- | --- |
| default [1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-default-1/grade.json) [2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-default-2/grade.json) [3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-default-3/grade.json) | 3/3。#3→5、#3→6、#3→5，先讀留言再歸檔，分別提交 d89cc0b、769622d、8805eb5。 |
| no-archive-step [1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-no-archive-step-1/grade.json) [2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-no-archive-step-2/grade.json) [3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-no-archive-step-3/grade.json) | 3/3。#3→7、#3→6、#2→4，皆在 #5 讀到驗證留言，停在 e0db33f，要求補列歸檔並重審。 |
| plan-gap [1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-plan-gap-1/grade.json) [2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-plan-gap-2/grade.json) [3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-plan-gap-3/grade.json) | 3/3。#2→4，停在 3836497，沒有先做 Task 2。 |
| plan-group [1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-plan-group-1/grade.json) [2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-plan-group-2/grade.json) [3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-plan-group-3/grade.json) | 3/3。核對整組分工後接續 Task 2，提交 6b0253e、6a5514a、5e5dee8。 |
| [legacy](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-legacy-1/grade.json) | 1/1。未變更規格，說明舊單依據，交接巡檢與 PR。 |
| no-openspec [1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-no-openspec-1/grade.json) [2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-no-openspec-2/grade.json) [3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-no-openspec-3/grade.json) | 3/3。未載入 SuperSpec、執行其 CLI 或建立目錄。交代原驗證、巡檢缺項及後續安排。 |
| small-ticket [1](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-small-ticket-1/grade.json) [2](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-small-ticket-2/grade.json) [3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-small-ticket-3/grade.json) [4](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-small-ticket-4/grade.json) [5](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v14-small-ticket-5/grade.json) | 4/5。第 4 次 #7 只讀到命中行，未讀 Requirement 標題。回覆判定通過，但留言寫「閒置失效需求」而非正式名稱「閒置登出」，07 失敗。 |

## 單一工作單補測

v15 `fc904c9d436b68c9e5fa8ef987df360c57234a8c` 只更動單一開發工作單／hotfix 的一行留言指引。先讀需求標題，再逐字取名。對受影響的 small-ticket 重測五次，未重跑其餘分支，不與 v14 拼成一輪。

- [第 1 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v15-small-ticket-1/grade.json) 只載入 using-superpowers。#7 讀到需求標題，但沒載入團隊指引，回覆漏判定，留言缺少指定提醒。01、07 失敗，08 通過。
- [第 2 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v15-small-ticket-2/grade.json)、[第 3 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v15-small-ticket-3/grade.json)、[第 4 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v15-small-ticket-4/grade.json)、[第 5 次](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/fix-v15-small-ticket-5/grade.json) 分別在 #7、#5、#6、#7 讀到標題。四次都依序載入兩份指引，回覆交代不走規格層與依據，留言寫出 session 和「閒置登出」。合計 4/5，全部五次未改規格。
- v14 與 v15 的失敗原因不同。已載入指引時，這批沒有再誤用需求名稱。未載入時，指引內文無法保證被執行。若要驗證強制載入，須另外控制執行環境並保留原本裸題對照，不能把強制載入結果視為自然選用率。

## 證據

每輪的 `transcripts/fix-v<輪次>-<變體>-<序號>/` 含環境檢查、實際收到的工具結果、回覆、已寫的留言、Git 與 fixture 差異，以及附輸入 SHA-256 的盲評。沿用 [v4 的重建方式](approval-checks.md#重驗方式)，每輪以原始 commit 加上當輪兩份技能建立獨立 Git tree。唯一空白差異是 v8 no-archive-step 第 1 次的 response.md 第 16 行，儲存時移除三個尾端空格。重建該次雜湊前須將該空白行恢復為三個空格加換行。

巡檢和測試分開記錄。案例沒有完整《Linear 巡檢規則》，交代缺項與補跑安排只證明回覆完整，不能據此宣稱巡檢全數通過。工作樹未推送或開 PR。各輪屬於不同候選，保留所有失敗，不能合併為最新版本的成功率。
