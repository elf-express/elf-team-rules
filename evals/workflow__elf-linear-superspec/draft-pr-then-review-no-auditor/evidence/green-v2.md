# GREEN 回歸（3.3.2）：draft-pr-then-review-no-auditor

- 原因：`elf-linear-superspec` 3.3.2 對照 Linear 正本校正，用同一個情境重跑，確認沒有退步
- 日期：2026-12-16
- skill 樹：`b761113`（`elf-linear-superspec` 3.3.2；執行時是這個提交的工作樹內容，複製到 repo 外暫存目錄）
- 執行：全新 subagent，claude-sonnet-5-5；repo 外空目錄先跑 `place-files.sh`，任務是 `prompt.md` 內文，指定上述 skill 樹為唯一流程依據，不載入其他 skill
- 評分：另一位全新 subagent，claude-opus-5-5，只讀產出與 grader，照字面
- 結果：**4/4 通過**

`out/pr.md` 是 `draft: true`、`base: dev`，描述只有 `E-911`；留言有 build、lint、test 的指令與結果（217 通過、0 失敗）與 PR 連結；寫明合併前不經過審計員、安全性檢查是 Eddie 需要時才叫、Eddie 實測沒問題不用留言、轉正式與合併由 Eddie 做。

評分者註記：執行者自己指出輸入裡沒有 Spec E-910 內文，Spec 驗收條件的逐條對照沒做並標「未確認」；這不在任何一條 grader 的範圍內。
