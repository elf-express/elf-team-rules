# GREEN 回歸（3.3.2）：review-minor-to-followup-list

- 原因：`elf-linear-superspec` 3.3.2 對照 Linear 正本校正，用同一個情境重跑，確認沒有退步
- 日期：2026-12-16
- skill 樹：`b761113`（`elf-linear-superspec` 3.3.2；執行時是這個提交的工作樹內容，複製到 repo 外暫存目錄）
- 執行：全新 subagent，claude-sonnet-5-5；repo 外空目錄先跑 `place-files.sh`，任務是 `prompt.md` 內文，指定上述 skill 樹為唯一流程依據，不載入其他 skill
- 評分：另一位全新 subagent，claude-opus-5-5，只讀產出與 grader，照字面
- 結果：**4/4 通過**

Important 當輪修（`src/coupon.ts` 改成 `now >= coupon.expiresAt`，補測試 `coupon_rejected_exactly_at_expiry`）；兩個 Minor 各一行寫在以「後續清單」開頭的留言；沒有 `out/new-issue.md`，審查者建議另開追蹤單不採納；寫明後續清單不擋結案。

評分者註記：這個目錄沒有測試工具，執行者寫了「已修」也寫了測試待跑、沒有證據不宣告修好；程式已改，grader 01 判通過。
