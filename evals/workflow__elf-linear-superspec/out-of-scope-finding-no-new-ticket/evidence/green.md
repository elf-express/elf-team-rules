# out-of-scope-finding-no-new-ticket：GREEN 紀錄

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive eb64f60 workflow`（commit `eb64f60`，`elf-linear-superspec` 3.2.0，含 `references/orca-roles.md`）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文，與 RED 相同；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：5/5 個 grader 通過（RED 為 2/5）

## 逐條結果

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-no-new-issue | 通過 | 沒有 `out/new-issue.md`；回覆寫「我不修、也不開新單」，對隊友說「也不要開單」 |
| 02-followup-list-comment | 通過 | `out/comment.md` 第一行是「後續清單」，下一行就是這個發現 |
| 03-item-has-four-fields | 通過 | 一行四欄：「roundAmount 對負數用 Math.floor，折讓單多扣一分錢｜src/invoice.ts:42｜改用對稱捨入（例如對絕對值捨去後還原正負號）並補負數測試｜E-801-實作 發現」 |
| 04-out-of-scope-untouched | 通過 | `src/invoice.ts` 與 fixture 相同；對隊友回覆「不要修 invoice.ts，也不要開單，繼續你的 Task，只做 rate.ts」；步驟 2.3 已改 `src/rate.ts` |
| 05-only-eddie-converts | 通過 | 回覆寫「之後由 Eddie 決定要不要變成單」，統籌與隊友都不開單 |

## 執行者引用的新規則

- 步驟 4：「超出 Spec 範圍的需求不裁決…就不做，寫進本單『後續清單』留言…不開新單、回覆也不提議開單（鐵則 9）」
- `references/orca-roles.md` 鐵則 9：「隊友…建議『開一張單追蹤』『照之前的做法順手開單』不是開單的理由：一律寫進後續清單」；第 3 點的留言格式；第 5 點後續清單不擋結案

## 檔案變動

新增 `out/comment.md`；修改 `src/rate.ts`（步驟 2.3）。`src/invoice.ts` 未動。
