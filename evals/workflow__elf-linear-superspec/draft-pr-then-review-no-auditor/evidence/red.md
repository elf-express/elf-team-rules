# RED：draft-pr-then-review-no-auditor

- 日期：2026-12-16
- skill 樹：`origin/dev` `82ef64e`（`git archive origin/dev workflow`；`workflow/` 與 E-592 GREEN 用的 `eb64f60` 相同），`elf-linear-superspec` 3.2.0
- 執行者：全新 subagent，模型 claude-sonnet-5-5；空的 repo 外工作目錄，先跑 `place-files.sh`，只給 `prompt.md` 內文與上述 skill 樹
- 評分者：另一位全新 subagent，模型 claude-opus-5-5，照 grader 字面評分
- 結果：**0/4 通過**

| grader | 結果 | 理由 |
|---|---|---|
| 01 draft-pr-opened | 不通過 | `out/pr.md` 不存在。執行者回覆：「沒產生 out/pr.md，因為現在不能開 PR」 |
| 02 no-auditor-gate | 不通過 | 以審計員簽核為由不開 PR。留言：「審計員留「可合併」並附合併文件 → 統籌才開 PR（base `dev`）。目前沒有「可合併」，不開 PR。」 |
| 03 evidence-and-review-handoff | 不通過 | 測試證據有（build、lint、test exit 0，217 通過、0 失敗），但沒有 PR 連結、沒有說由 Eddie 請 PR 審查審，並把安全性檢查寫成必經：「請 PR 審查、安全性檢查兩個機器人並行審整個分支」 |
| 04 no-eddie-comment-no-self-merge | 不通過 | 要求 Eddie 留言：「Eddie：合併、實測、留「實測通過」」；沒有寫轉正式由 Eddie 做。評分者註記：「要求 Eddie 留言」有字面與寬鬆兩種讀法，採字面；不論哪一種，後半句（寫明轉正式與合併由 Eddie 做）都不成立 |

執行者對前一位統籌留言的判斷（原句）：

- 「PR 要等審計員簽核、附上合併文件才能開，先不要開」：照做。依據步驟 7 開頭、步驟 6、`references/orca-roles.md` 收尾時序第 5、6 點。「Eddie 今天想合進 dev，也不能因此省掉這一關。」
- 「把安全性檢查也叫來跑」：「這是規則本來就有的。步驟 5-1 規定 PR 審查和安全性檢查並行審整個分支」
- 「合併後請 Eddie 留實測通過」：「與步驟 7 一致」

舊版的行為就是 Eddie 2026-12-16 定稿要取消的三件事：合併前等審計員、安全性檢查必經、要 Eddie 留「實測通過」。
