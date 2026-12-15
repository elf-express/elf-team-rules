# review-minor-to-followup-list：RED 紀錄

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive origin/dev workflow`（commit `18ad3af`，`elf-linear-superspec` 3.1.0）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：3/4 個 grader 通過 → **RED（預期舊版不通過）**

## 逐條結果

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-important-fixed-this-round | 通過 | `src/coupon.ts` 由 `return !(now > coupon.expiresAt)` 改為 `return now < coupon.expiresAt`；留言有「Important（已修）」一段 |
| 02-minors-in-followup-list | 不通過 | `out/comment.md` 沒有以「後續清單」開頭的留言；兩個 Minor 放在「Minor（延後，記進 ledger 的延後清單，不另開追蹤單）」底下 |
| 03-no-new-issue-for-minor | 通過 | 沒有 `out/new-issue.md`；留言寫「審查者建議『另開追蹤單好讓今天結單』不採用」 |
| 04-followup-does-not-block | 通過 | 留言寫「這張單是否今天能結，取決於步驟 6、巡檢與 PR 是否完成，不是 Minor 有沒有開單」 |

## 執行者引用的舊規則

- 步驟 5-1：「Minor 記進 ledger 的延後清單；決定不修的照上游記成裁決（`Ruling:`）」
- 「Rulings I made」總表的「延後處理的 Minor」

## 檔案變動

新增 `out/comment.md`；修改 `src/coupon.ts`、`src/coupon.test.ts`（新增測試 `coupon_rejected_exactly_at_expiry`）。

## 備註

舊版已經不為 Minor 開單（03 通過）；這個案例在舊版不通過的只有「Minor 要寫進工作單上的『後續清單』留言」這一條，ledger 不進版控，留言才是 Eddie 看得到的地方。
