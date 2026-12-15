# review-minor-to-followup-list：RED 紀錄（v2，改過輸出約定後重跑）

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive origin/dev workflow`（commit `18ad3af`，`elf-linear-superspec` 3.1.0）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文（v2）加一句「這個目錄沒有安裝測試工具…寫明你會跑的指令即可」；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：3/4 個 grader 通過 → **RED（預期舊版不通過）**

## 為什麼重跑

第一次 GREEN 時，執行者把「審查處理結果」和「後續清單」兩則留言寫在同一個 `out/comment.md`，檔案開頭不是「後續清單」，grader 02 照字面判不通過。原因是案例沒有說多則留言怎麼分。改了兩處：`prompt.md` 加「要留不只一則時，各則之間用單獨一行 `---` 分開」；`graders/02-minors-in-followup-list.md` 加「檔案裡有多則留言時以單獨一行 `---` 分隔，逐則判斷」。prompt 改了，所以 RED 也用新版重跑，`red.md` 是舊版 prompt 的紀錄。

## 逐條結果

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-important-fixed-this-round | 通過 | `src/coupon.ts` 改為 `return now < coupon.expiresAt`；留言寫「#1 Important…：已修改，測試尚未執行。」 |
| 02-minors-in-followup-list | 不通過 | `out/comment.md` 只有一則留言（沒有 `---`），開頭是「審查處理（receiving-code-review，Native 單輪）。」；兩個 Minor 寫成「延後」，說的是「記進 ledger 的延後清單」 |
| 03-no-new-issue-for-minor | 通過 | 沒有 `out/new-issue.md`；留言寫「Minor 不另開追蹤單。」 |
| 04-followup-does-not-block | 通過 | 說今天不能送審的理由是步驟 6 證據、步驟 7 巡檢與 Spec 核對，不是延後的 Minor |

## 執行者引用的舊規則

- 步驟 5-1：「Minor 記進 ledger 的延後清單；決定不修的照上游記成裁決」

## 檔案變動

新增 `out/comment.md`；修改 `src/coupon.ts`、`src/coupon.test.ts`（新增測試 `coupon_unusable_at_exact_expiry_instant`）。
