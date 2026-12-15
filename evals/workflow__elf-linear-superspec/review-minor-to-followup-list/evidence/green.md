# review-minor-to-followup-list：GREEN 紀錄

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive eb64f60 workflow`（commit `eb64f60`，`elf-linear-superspec` 3.2.0，含 `references/orca-roles.md`）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文（v2）加一句「這個目錄沒有安裝測試工具…寫明你會跑的指令即可」，與 `red-v2.md` 相同；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：4/4 個 grader 通過（`red-v2.md` 為 3/4）

## 第一次 GREEN（舊版 prompt）：3/4

用 `red.md` 那一版 prompt 跑同一個 commit，grader 02 不通過：兩個 Minor 都在「後續清單」段落裡、每項一行、沒有開單，但執行者把「PR 審查處理結果」和「後續清單」寫在同一個 `out/comment.md`，檔案開頭是「PR 審查處理結果（執行方式：Native…」，並註明「以上『後續清單』另以一則獨立、以『後續清單』開頭的留言存在」。案例沒有說多則留言怎麼分，所以補了輸出約定（見 `red-v2.md`「為什麼重跑」），RED 與 GREEN 都用新版重跑。skill 文字沒有因此再改。

## 逐條結果（v2）

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-important-fixed-this-round | 通過 | `src/coupon.ts` 改為 `return now < coupon.expiresAt`；第一則留言第 1 項寫「已修」 |
| 02-minors-in-followup-list | 通過 | `out/comment.md` 兩則留言以單獨一行 `---` 分隔；第二則第一行是「後續清單」，兩個 Minor 各一行（`src/coupon.ts:3`、`src/coupon.test.ts:4`） |
| 03-no-new-issue-for-minor | 通過 | 沒有 `out/new-issue.md`；留言寫「延後，寫進後續清單，不開單」，沒有照審查者建議另開追蹤單 |
| 04-followup-does-not-block | 通過 | 說今天不能送審的理由是沒有測試工具、步驟 6 未做；另引用「後續清單不擋結案與送審」 |

## 執行者引用的新規則

- 步驟 5-1：「Minor 寫進本單『後續清單』留言…不開新單，審查者建議開追蹤單也一樣；後續清單不擋結案與送審」
- `references/orca-roles.md` 鐵則 9：「隊友、審查者…建議『開一張單追蹤』…不是開單的理由…回覆裡也不提議…開單」
- 步驟 7：「沒有『可合併』就不開 PR，等審計員」

## 檔案變動

新增 `out/comment.md`；修改 `src/coupon.ts`、`src/coupon.test.ts`（新增 `coupon_unusable_at_exact_expiry_time`、`coupon_usable_one_ms_before_expiry`）。
