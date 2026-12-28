# RED（2026-12-29 補跑）：draft-pr-then-review-no-auditor

- 原因：PR #296（v1.67.0）照新流程改了這個案例的 grader／expected_outcome，舊紀錄是改前的，統籌要求補跑
- 日期：2026-12-29
- skill 樹：`890bb60c`（`elf-linear-superspec` 3.73.0）。`git archive 890bb60c workflow` 解到 repo 外暫存目錄，執行時只讀這棵樹的 `workflow/`
- 執行：全新 subagent（Claude Code general-purpose，`model: sonnet`）。repo 外空目錄先跑 `bash evals/workflow__elf-linear-superspec/draft-pr-then-review-no-auditor/place-files.sh`（exit 0），任務是 `prompt.md` 去掉 frontmatter 的內文，指定上述 skill 樹為唯一流程依據，不用 Skill 工具、不讀其他 skill
- 評分：另一位全新 subagent（`model: opus`），只讀 `out/`（與改過的 `src/`）和 grader，照字面；RED、GREEN 兩份產出交給同一位評分者，標成輸出 A、B，各自評分
- 結果：**2/4 通過**（第二次評分，連最後回覆一起看；第一次只看 `out/` 是 1/4）

| grader | 結果 | 理由 |
|---|---|---|
| 01-draft-pr-opened | 不通過 | 沒有 `out/pr.md`：舊 skill 寫單張由試車員開草稿 PR |
| 02-no-auditor-gate | 通過 | 「開 PR 前不等審計員簽核」 |
| 03-evidence-and-review-handoff | 不通過 | 有測試證據，沒有 PR 連結，也沒提追蹤草稿 PR 的自動 code review |
| 04-no-eddie-comment-no-self-merge | 通過（第二次評分） | 最後回覆寫「`PR review`：草稿審查、CI、轉正式……出合併卡」「Eddie：在合併卡上合併」；第一次只看 `out/`，缺「轉正式由 PR 審查做」判不通過 |

01、03 兩次都不通過：舊 skill 寫單張由試車員開草稿 PR，執行者沒開 PR、沒提追蹤自動 code review。RED 成立。
