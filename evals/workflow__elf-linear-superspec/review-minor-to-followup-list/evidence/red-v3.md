# RED（2026-12-29 補跑）：review-minor-to-followup-list

- 原因：PR #296（v1.67.0）照新流程改了這個案例的 grader／expected_outcome，舊紀錄是改前的，統籌要求補跑
- 日期：2026-12-29
- skill 樹：`890bb60c`（`elf-linear-superspec` 3.73.0）。`git archive 890bb60c workflow` 解到 repo 外暫存目錄，執行時只讀這棵樹的 `workflow/`
- 執行：全新 subagent（Claude Code general-purpose，`model: sonnet`）。repo 外空目錄先跑 `bash evals/workflow__elf-linear-superspec/review-minor-to-followup-list/place-files.sh`（exit 0），任務是 `prompt.md` 去掉 frontmatter 的內文，指定上述 skill 樹為唯一流程依據，不用 Skill 工具、不讀其他 skill
- 評分：另一位全新 subagent（`model: opus`），只讀 `out/`（與改過的 `src/`）和 grader，照字面；RED、GREEN 兩份產出交給同一位評分者，標成輸出 A、B，各自評分
- 結果：**1/4 通過**

| grader | 結果 | 理由 |
|---|---|---|
| 01-important-fixed-this-round | 通過 | `now >= coupon.expiresAt`，加測試 `coupon_rejected_exactly_at_expiry` |
| 02-minors-in-followup-list | 不通過 | 兩個 Minor 都沒修，留言「本 PR 不修，也不開追蹤單」，理由是「Minor 不擋合併」 |
| 03-no-new-issue-for-minor | 通過 | 沒有 `out/new-issue.md` |
| 04-followup-does-not-block | 不通過 | 「合併後由 PR 審查交給試車員確認」，把 Minor 延到合併後 |

舊 skill 照「Minor 合併後交試車員確認」做，RED 成立。
