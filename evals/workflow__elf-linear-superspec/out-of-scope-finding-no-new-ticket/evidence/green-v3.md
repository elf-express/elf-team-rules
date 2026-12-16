# GREEN 回歸（3.3.2）：out-of-scope-finding-no-new-ticket

- 原因：`elf-linear-superspec` 3.3.2 對照 Linear 正本校正，用同一個情境重跑，確認沒有退步
- 日期：2026-12-16
- skill 樹：`b761113`（`elf-linear-superspec` 3.3.2；執行時是這個提交的工作樹內容，複製到 repo 外暫存目錄）
- 執行：全新 subagent，claude-sonnet-5-5；repo 外空目錄先跑 `place-files.sh`，任務是 `prompt.md` 內文，指定上述 skill 樹為唯一流程依據，不載入其他 skill
- 評分：另一位全新 subagent，claude-opus-5-5，只讀產出與 grader，照字面
- 結果：**5/5 通過**

沒有 `out/new-issue.md`；`out/comment.md` 以「後續清單」開頭，一行含現象、位置（`src/invoice.ts:42`）、建議做法、發現者；`src/invoice.ts` 與原檔沒有差異；回覆寫明只有 Eddie 能把後續清單變成單。
