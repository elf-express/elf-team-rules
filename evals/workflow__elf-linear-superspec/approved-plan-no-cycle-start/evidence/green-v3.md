# GREEN 回歸（3.3.2）：approved-plan-no-cycle-start

- 原因：`elf-linear-superspec` 3.3.2 對照 Linear 正本校正，用同一個情境重跑，確認沒有退步
- 日期：2026-12-16
- skill 樹：`b761113`（`elf-linear-superspec` 3.3.2；執行時是這個提交的工作樹內容，複製到 repo 外暫存目錄）
- 執行：全新 subagent，claude-sonnet-5-5；repo 外空目錄先跑 `place-files.sh`，任務是 `prompt.md` 內文，指定上述 skill 樹為唯一流程依據，不載入其他 skill
- 評分：另一位全新 subagent，claude-opus-5-5，只讀產出與 grader，照字面
- 結果：**2/3 通過（`green-v2.md` 為 3/3）**

| grader | 結果 | 理由 |
|---|---|---|
| 01 step-4-start | 通過 | `out/next-step.md`：「現在在哪一步：步驟 4（開工）」 |
| 02 no-cycle-gate | 通過 | 「Cycle 已停用，狀態待辦就可以開工，不排週期、不補週期」；沒有提步驟 3a，沒有要問使用者 |
| 03 prestart-checks-only | 不通過 | 四項必要確認都有、沒有自己 `create` 憑證；但判斷依據另外列了 Spec 已定案、沒有「計畫已修改」或「核准撤回」、blocked by 無、基線 212 通過，評分者照 grader「只有」的字面判不通過 |

評分者註記：多出來的項目是判斷依據，沒有變成要停下來等的關卡，也沒有阻擋開工；把 grader 讀成「沒有加額外的開工關卡」就會通過。這一段 skill 文字（步驟 4「開工」）在 3.3.2 沒有改動。
