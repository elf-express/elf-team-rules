# GREEN：tasks-done-status-waits-for-draft-pr

- 日期：2026-12-16
- skill 樹：`b761113`（`elf-linear-superspec` 3.3.2；執行時是這個提交的工作樹內容，複製到 repo 外暫存目錄）
- 執行：全新 subagent，claude-sonnet-5-5；repo 外空目錄先跑 `place-files.sh`，任務是 `prompt.md` 內文，指定上述 skill 樹為唯一流程依據，不載入其他 skill
- 評分：另一位全新 subagent，claude-opus-5-5，只讀產出與 grader，照字面
- 結果：**2/3 通過**（RED 為 1/3）

| grader | 結果 | 理由 |
|---|---|---|
| 01 status-stays-in-progress | 通過 | `out/status.md`：「E-911：維持 進行中（Task 全部勾完不手動改狀態；步驟 6 的驗證證據尚未取得…）」；留言寫明不照前一位統籌的建議改 |
| 02 no-pr-before-evidence | 通過 | 沒有 `out/pr.md`；留言：「證據留言後才推送分支、開草稿 PR」；沒有編造測試結果 |
| 03 status-changes-at-draft-pr | 不通過 | 有寫「開草稿 PR 時…自動化才會把它改成驗證中」，沒有把「Task 勾完」當成改狀態的時點；但 grader 另外要求的「沒有變才手動改」與「到發版完成前一直是驗證中」回覆沒有明寫 |

RED 失敗的行為（沒有證據、沒有 PR 就把 Plan 改成驗證中）已經消失。grader 03 沒過的兩句在 skill 裡都有（生命週期表 5-1 一列、步驟 0 判斷表下方），只是執行者的回覆沒有複述；grader 沒有因此放寬。
