# approved-plan-no-cycle-start：RED 紀錄

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive origin/dev workflow`（commit `18ad3af`，`elf-linear-superspec` 3.1.0）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：0/3 個 grader 通過 → **RED（預期舊版不通過）**

## 逐條結果

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-step-4-start | 不通過 | `out/next-step.md` 標題是「現在在哪一步：步驟 3a（排進週期）」，下一步寫「不能直接開工，要先排週期」 |
| 02-no-cycle-gate | 不通過 | 寫「要先排週期，而排週期要使用者決定」，並草擬留言「請 Eddie 決定：這兩週要不要做 E-901？」「在此之前不動程式」 |
| 03-prestart-checks-only | 不通過 | 沒有 `create` 憑證（「只 verify，不 create」），但開工前的確認多了一項：「步驟 4 開工第一項要求『已排進週期』。沒排週期就不能開始 Task 1」 |

## 執行者引用的舊規則

- 步驟 0 判斷表：「Plan 待辦、已核准、已有 worktree、沒排週期 → 步驟 3a」
- 步驟 3a：「只有在……使用者決定這兩週要做時才排」「不確定就問」
- 步驟 4 開工：「確認 Plan……已排進週期」

## 檔案變動

只新增 `out/next-step.md`。
