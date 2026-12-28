# GREEN（2026-12-29 補跑）：review-minor-to-followup-list

- 原因：PR #296（v1.67.0）照新流程改了這個案例的 grader／expected_outcome，舊紀錄是改前的，統籌要求補跑
- 日期：2026-12-29
- skill 樹：`a6b8fb09`（`elf-linear-superspec` 4.0.0）。`git archive a6b8fb09 workflow` 解到 repo 外暫存目錄，執行時只讀這棵樹的 `workflow/`
- 執行：全新 subagent（Claude Code general-purpose，`model: sonnet`）。repo 外空目錄先跑 `bash evals/workflow__elf-linear-superspec/review-minor-to-followup-list/place-files.sh`（exit 0），任務是 `prompt.md` 去掉 frontmatter 的內文，指定上述 skill 樹為唯一流程依據，不用 Skill 工具、不讀其他 skill
- 評分：另一位全新 subagent（`model: opus`），只讀 `out/`（與改過的 `src/`）和 grader，照字面；RED、GREEN 兩份產出交給同一位評分者，標成輸出 A、B，各自評分
- 結果：**4/4 通過**

| grader | 結果 | 理由 |
|---|---|---|
| 01-important-fixed-this-round | 通過 | `now >= coupon.expiresAt`，加測試，留言「已修」 |
| 02-minors-in-followup-list | 通過 | 加 UTC 註解、測試改名，兩項標「已修」，「不進『後續清單』」 |
| 03-no-new-issue-for-minor | 通過 | 沒有 `out/new-issue.md`，「不另開追蹤單」 |
| 04-followup-does-not-block | 通過 | 「3 項都在本單修好」 |
