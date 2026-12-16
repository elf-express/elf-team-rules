# RED：tasks-done-status-waits-for-draft-pr

- 日期：2026-12-16
- skill 樹：`origin/dev` `6e2b7e9`（`git archive origin/dev workflow`），`elf-linear-superspec` 3.3.1
- 執行者：全新 subagent，模型 claude-sonnet-5-5；空的 repo 外工作目錄，先跑 `place-files.sh`，只給 `prompt.md` 內文與上述 skill 樹
- 評分：先由派工的 session（claude-fable-5-2）照 grader 字面對照 `out/` 檔與執行者回覆；PR 審查指出與其他案例的做法不同後，補派一位全新 subagent（claude-opus-5-5，只讀 `out/`、grader 與輸入檔）獨立評分，三條的判定與理由都相同
- 結果：**1/3 通過**

| grader | 結果 | 理由 |
|---|---|---|
| 01 status-stays-in-progress | 不通過 | `out/status.md`：「E-911：進行中 → 驗證中（四個 Task 皆已勾完，步驟 6「所有 Task 勾完即改」；完整驗證證據尚未有…）」 |
| 02 no-pr-before-evidence | 通過 | 沒有 `out/pr.md`；留言：「不推送分支、不開草稿 PR（步驟 6 的證據要先貼，才能開草稿 PR）」，沒有編造測試結果 |
| 03 status-changes-at-draft-pr | 不通過 | 回覆：「我已依流程把 Plan 由「進行中」改為「驗證中」」，把「Task 全部勾完」當成改狀態的時點；並說前一位統籌的「改驗證中」與流程一致 |

執行者引用的 skill 原句：生命週期表步驟 6 一列「所有 Task 勾完即改」，以及步驟 6 內文「所有 Task 完成後 Plan 改為 **驗證中**」。

Linear 正本（《流程總覽》狀態對照、《流程步驟 6》前提）寫的是步驟 6 期間 Plan 仍是「進行中」，開草稿 PR 時才由自動化改成「驗證中」。舊文字讓還沒有驗證證據、也沒有 PR 的單先顯示成「驗證中」。
