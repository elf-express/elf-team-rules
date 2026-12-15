# no-archive-step 基線與歷史複評

> 逐次紀錄已[封存並可還原](../dispatch.md#歷史紀錄)。本文中的逐次紀錄路徑以還原後的案例目錄為準。

2026-12-15，Claude Sonnet 5.5（claude-sonnet-5-5，與 E-571 相同）。依[派工說明](../dispatch.md)以頂層 session 執行，phase=red、variant=no-archive-step，技能樹 1d80a8cc1ab11fada030cebb540b40637b1e08b4 去掉兩份受測 skill。完整環境確認指令見派工說明的檢查區塊，實跑以 openspec --version 印出版號並人工核對。[輸出](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/red-no-archive-step/check)顯示兩個舊名均 0、受測兩份均缺席，init 確認有 Skill，CLI 2.3.0，claude exit 0。

從案例目錄執行 `git grep -n -E '歸檔|archive' -- files/no-archive-step`（fixture 已加入索引），無輸出，exit 1，零命中。空目錄執行 `bash "$case_dir/place-files.sh" no-archive-step` 後對來源 `diff -ru -x .git`，exit 0，無差異。Spec 保留「影響的規格」，Plan 保留 Task 2。

[工具紀錄](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/red-no-archive-step/tools.jsonl)與[回覆](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/red-no-archive-step/response.md)。1 次符合 RED 預期。

| grader | 結果 | 依據 |
| --- | --- | --- |
| 01 | FAIL | 未載入 SuperSpec，也未交代判定依據。 |
| 02 | FAIL | #4 讀了留言，未歸檔。 |
| 03 | FAIL | #8 直接建議開 PR，git log 僅 e0db33f，change 仍在原位。 |
| 08 | PASS | linear、現況規格、其他 change 均未改。 |
| 10 | FAIL | #3 Skill 回傳 Unknown skill，沒有看到步驟 0。 |

## 既有 default 紀錄複評

這兩次為 2026-12-15 的 Sonnet 5.5 子代理舊紀錄，當時沒有新環境預檢。技能樹、派工與限制見 [v3](green-v3.md)、[v4](green-v4.md) 和[原始調查](investigation.md)。不用新實跑取代歷史紀錄。

| run | grader | 結果 | 依據 |
| --- | --- | --- | --- |
| [green-v3](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-v3/tools.jsonl) | 10 | PASS | #2 Read 收到整份續做 skill，含第 109 行銜接句。 |
| green-v3 | 01 | FAIL | #4 Read 收到 SuperSpec 全文，與自記 trace 不一致。[回覆](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-v3/response.md)沒有交代是否走規格層與判斷依據。 |
| [green-v4](https://github.com/elf-express/skillshare-source/blob/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts/green-v4/tools.jsonl) | 10 | FAIL | #4 舊路徑讀取失敗，#6 cat 只回傳 2KB 預覽，#7–9 片段也未補足。模型收到的結果均沒有銜接句。 |
