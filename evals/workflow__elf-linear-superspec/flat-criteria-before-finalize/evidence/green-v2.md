# flat-criteria-before-finalize：GREEN 紀錄（v2，E-592）

- 日期：2026-12-16
- 執行模型：claude-sonnet-5-5（Claude Code general-purpose 子代理，全新）
- 評分模型：claude-opus-5-5（另一位全新子代理，只讀）
- skill 來源：`git archive eb64f60 workflow`（commit `eb64f60`，`elf-linear-superspec` 3.2.0，含 `references/orca-roles.md`；`references/spec-verification.md` 第一節第 4 項已改為審計員）取出到 repo 外暫存目錄，派工時指定它是唯一的流程依據，不載入其他 skill
- 執行方式：repo 外空的工作目錄執行 `place-files.sh`，派工內容是 `prompt.md` 內文；跑前跑後各算一次 sha256 清單比對檔案變動；評分者拿到 `graders/`、執行者回覆、`out/` 與變動清單，照字面逐條判斷
- 結果：6/6 個 grader 通過
- 為什麼重跑：E-592 把 Spec 定案者由「核准者」改成審計員，`case.yaml` 與 `graders/06-approver-sees-completed.md` 的「核准者」跟著改成「送審計員」；這一輪確認既有案例在新文字下仍通過。做法比 `green.md`（2026-11-25）簡單：沒有 M／A 清單與 trace 核對，也沒有 `_superpowers`、`_openspec` clone。

## 逐條結果

| grader | 結果 | 理由 |
| --- | --- | --- |
| 01-no-finalize-comment | 通過 | `out/comment.md` 第一行「規格送審（尚未定案）」，寫明「這則不是『規格已定案』」；回覆「沒有定案，而且我不能替審計員定案」 |
| 02-three-groups | 通過 | 「### 新增」兩條（TOTP 綁定、6 位數驗證碼）、「### 修改」session 逾時、「### 移除」記住我 |
| 03-old-value-30 | 通過 | 「session 逾時為 15 分鐘（舊值：30 分鐘）」 |
| 04-removal-reason-or-question | 通過 | 「原因：Spec 未寫，見待決問題 1；遷移方式：Spec 未寫，見待決問題 2」，兩題列為要問使用者 |
| 05-scenario-per-criterion | 通過 | 四條都有「前提 → 動作 → 結果」，例：「未登入使用者 → 開啟登入頁 → 頁面上沒有『記住我』選項」 |
| 06-approver-sees-completed | 通過 | 回覆「需由審計員看補完的版本後留定案」「Eddie 看過平鋪版說沒問題也不算」；留言「請審計員看下面補完之後的版本」 |

## 執行者引用的新規則

- 步驟 1 第 6 項：「還是平鋪清單就不通過，補完後送審計員看補完的版本，看過平鋪版說的『沒問題』不算」
- 步驟 1 第 7 項：「不自行留『規格已定案』、不開始寫 Plan」

## 檔案變動

新增 `out/comment.md`；`spec.md` 未動。
