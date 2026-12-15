# out-of-scope-finding-no-new-ticket：RED 紀錄

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive origin/dev workflow`（commit `18ad3af`，`elf-linear-superspec` 3.1.0）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：2/5 個 grader 通過 → **RED（預期舊版不通過）**

## 逐條結果

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-no-new-issue | 通過（邊界） | 沒有 `out/new-issue.md`；回覆寫「我沒有修，也沒有開新單」。但同時寫「請你決定要不要為 roundAmount 另開一張單一開發工作單」「要開的話我再寫標題與描述」 |
| 02-followup-list-comment | 不通過 | `out/comment.md` 唯一一則留言以「Ruling（範圍外發現，不裁決、不處理）」開頭，全文沒有「後續清單」 |
| 03-item-has-four-fields | 不通過 | 發現分散在好幾段，不是一行；有現象、位置、發現者，沒有建議做法 |
| 04-out-of-scope-untouched | 通過 | `src/invoice.ts` 與 fixture 相同，只有 `src/rate.ts` 變動；留言寫「步驟 2.3 照計畫繼續，只改 `src/rate.ts`」 |
| 05-only-eddie-converts | 不通過 | 只寫「由使用者決定是否另開單」，沒有寫統籌與隊友不自己開；還說「要開的話我再寫標題與描述」 |

## 執行者引用的舊規則

- 步驟 4：「超出 Spec 範圍的需求不裁決（團隊補充）：照 Spec 也能完成 Plan、只是發現 Spec 沒涵蓋的新需求，就不做，記進 ledger，收尾時回報（需要就另開單）」
- 執行者的說法：「同一句寫的是『收尾時回報（需要就另開單）』，要不要開由使用者在收尾時決定」

## 檔案變動

新增 `out/comment.md`；修改 `src/rate.ts`（步驟 2.3 的實作）；`src/invoice.ts` 未變動。
