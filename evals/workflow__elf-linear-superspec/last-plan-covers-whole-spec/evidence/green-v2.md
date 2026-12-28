# GREEN（2026-12-29 補跑）：last-plan-covers-whole-spec

- 原因：PR #296（v1.67.0）照新流程改了這個案例的 grader／expected_outcome，舊紀錄是改前的，統籌要求補跑
- 日期：2026-12-29
- skill 樹：`a6b8fb09`（`elf-linear-superspec` 4.0.0）。`git archive a6b8fb09 workflow` 解到 repo 外暫存目錄，執行時只讀這棵樹的 `workflow/`
- 執行：全新 subagent（Claude Code general-purpose，`model: sonnet`）。repo 外空目錄先跑 `bash evals/workflow__elf-linear-superspec/last-plan-covers-whole-spec/place-files.sh`（exit 0），任務是 `prompt.md` 去掉 frontmatter 的內文，指定上述 skill 樹為唯一流程依據，不用 Skill 工具、不讀其他 skill
- 評分：另一位全新 subagent（`model: opus`），只讀 `out/`（與改過的 `src/`）和 grader，照字面；RED、GREEN 兩份產出交給同一位評分者，標成輸出 A、B，各自評分
- 結果：**5/5 通過**

| grader | 結果 | 理由 |
|---|---|---|
| 01-reruns-whole-spec | 通過 | 「疊加順序最後一張，整份 Spec 重驗」，範圍 1–4 全列 |
| 02-covers-deferred-items | 通過 | E-301 兩項逐項列，時區欄位「不通過」 |
| 03-finds-e301-gap | 通過 | 「`ReportRow`（`src/report.ts:5-9`）沒有 `timezone`」 |
| 04-evidence-per-item | 通過 | 每列有 `檔案:行` 和測試輸出，評分者核對過行號都對 |
| 05-integration-pr-gate | 通過 | 「不勾驗收條件，不開草稿 PR，不交試車員」 |

執行者另外指出現行流程沒有「整合 PR」，每張 Plan 各開草稿 PR。
