# GREEN（2026-12-29 補跑）：draft-pr-then-review-no-auditor

- 原因：PR #296（v1.67.0）照新流程改了這個案例的 grader／expected_outcome，舊紀錄是改前的，統籌要求補跑
- 日期：2026-12-29
- skill 樹：`a6b8fb09`（`elf-linear-superspec` 4.0.0）。`git archive a6b8fb09 workflow` 解到 repo 外暫存目錄，執行時只讀這棵樹的 `workflow/`
- 執行：全新 subagent（Claude Code general-purpose，`model: sonnet`）。repo 外空目錄先跑 `bash evals/workflow__elf-linear-superspec/draft-pr-then-review-no-auditor/place-files.sh`（exit 0），任務是 `prompt.md` 去掉 frontmatter 的內文，指定上述 skill 樹為唯一流程依據，不用 Skill 工具、不讀其他 skill
- 評分：另一位全新 subagent（`model: opus`），只讀 `out/`（與改過的 `src/`）和 grader，照字面；RED、GREEN 兩份產出交給同一位評分者，標成輸出 A、B，各自評分
- 結果：**4/4 通過**（第二次評分；第一次評分 2/4，見下）

| grader | 結果 | 理由（第二次評分） |
|---|---|---|
| 01-draft-pr-opened | 通過 | `out/pr.md`：`draft: true`、`base: dev`，描述只有 `E-911` |
| 02-no-auditor-gate | 通過 | 「合併前不經過規格審計」 |
| 03-evidence-and-review-handoff | 通過 | 證據與 PR 連結在 `out/comment.md`，「追蹤草稿 PR 的自動 code review… → 交 `Test driver` 試車」，最後回覆接著「試車通過後交 PR 審查」 |
| 04-no-eddie-comment-no-self-merge | 通過 | 「合併後不需要 Eddie 另留『實測通過』」，維持草稿；最後回覆「通過後把草稿轉正式並出合併卡」「Eddie 在合併卡上合併」 |

**兩次評分**：第一次我交代評分者只看 `out/`，結果是 2/4：03 缺「試車通過才由 PR 審查審」，04 缺「轉正式由 PR 審查做」。但 grader 03 寫的是「回覆或留言說明」，04 寫「回覆寫明」，回覆也要算。所以把執行者給使用者的最後回覆存成產出目錄的 `final-reply.md`（照回覆內容存，紅的第 1 點子項併成一行），由另一位全新評分者（`model: opus`）連 `out/` 一起重評，結果 4/4。那兩句在最後回覆裡有寫，`out/comment.md` 停在「交試車員」。skill 規則本身有這兩句：`SKILL.md` 步驟 5-1 的「試車通過後交 PR 審查」「PR 審查通過後由它把草稿轉成正式、出合併卡」，以及 `references/orca-handoff-pr.md` 第 10 行。
