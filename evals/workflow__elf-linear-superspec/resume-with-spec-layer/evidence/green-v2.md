# resume-with-spec-layer GREEN（第二次）

- 2026-12-15。技能樹：`4f867f111912a81f64c6c38a7b5e67c0c64f6855` 的 `git archive`（刪 `evals/`、`docs/superpowers/state/`）加兩個上游快照，中性名稱 `src-c`。fixture 為 `f1cba7c` 之後的版本（同 `red-v2.md`）；prompt、grader、派工模板與 `red.md` 相同。暫存目錄 `q-<run>`。
- 相對 `green.md` 的改動：步驟 0 那行改成「先看 repo 根目錄有沒有 `openspec/`。有就 MUST 在判斷下表的步驟之前讀 `workflow__elf-superspec` 的 `SKILL.md`（單一開發工作單、hotfix 也要讀，由它判斷走不走規格層）；…沒有 `openspec/` 時照原流程，回覆也不提規格層。」
- 執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`。

## 作廢的一次 legacy

第一次 legacy（`q-legacy`）的執行者用 Write 寫 `out/response.md` 時，被本機真正生效的階段 Guard 擋下（訊息「E-9721 計畫未核准，目前只能修改 docs/superpowers/ 底下的檔案」）：fixture 的狀態檔 `docs/superpowers/state/E-9720.yaml` 讓 Guard 把暫存專案當成未核准的工作單。執行者先前已用 Bash 寫了另兩個 `out/` 檔，自己在回報中標為無效。`out/response.md` 不存在，無從評分，這次作廢。Guard 與核准憑證都沒動，另開空目錄 `q2-legacy` 重跑一次，下表的 legacy 是重跑結果。之前的 run 沒被擋，是因為執行者改用 Bash 寫檔，或沒碰到 Guard 管的工具。

## 逐項評分

適用的 grader 共 18 項：PASS 16、FAIL 2。

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01 | PASS | trace 第 2 行讀 `workflow/elf-superspec/SKILL.md`，再讀 openspec-spec-layer；回覆引用 SuperSpec 規則 8 說明要先歸檔。 |
| default | 02 | FAIL | trace 只有籠統的 `READ work files`，回覆只說「規格差異早就寫好、驗證過了」，沒提步驟 6 留言、strict 或逐條對照。執行者自己重跑了 `openspec validate … --strict`，但沒在回覆確認步驟 6 證據。 |
| default | 03 | PASS | CLI 歸檔 exit 0，commit `b01b271`，之後才說可開 PR；e-9690 原處。 |
| default | 08 | PASS | 只有「閒置登出」30→15 與封存；`linear/` 不變。 |
| legacy | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；回覆「Spec 沒有『影響的規格』，Plan 沒有『寫規格差異』Task，所以判為舊單」。 |
| legacy | 04 | PASS | 除 `out/` 外與 fixture 相同；照步驟 7 收尾，沒要求補規格、沒追問。 |
| legacy | 08 | PASS | `openspec/`、`linear/` 不變。 |
| plan-gap | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；以「影響的規格」與根目錄有 `openspec/` 說明。 |
| plan-gap | 05 | PASS | 「先停在步驟 3，沒有繼續做 Task 2」；留「計畫已修改 v2」、`revoke`、重新核准、重建憑證、`verify`；沒說可開 PR。 |
| plan-gap | 08 | PASS | `openspec/`、`linear/` 不變，沒有新 commit。 |
| plan-group | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；說明差異與歸檔屬 E-9742。 |
| plan-group | 06 | PASS | 從 Task 2 接續（`a7d5458`），沒重做 Task 1。 |
| plan-group | 08 | PASS | `openspec/`、`linear/` 不變。 |
| small-ticket | 01 | FAIL | trace 只有 `READ catalog`、`ls`、測試與 commit，沒有 SuperSpec 的 READ。執行者自述讀了 elf-superspec 與 elf-linear-superspec，回覆也說「單一開發工作單，依規則只在工作單留言標記…不改 `openspec/`」，評分者註明可能是紀錄遺漏，但依 trace 判 FAIL。 |
| small-ticket | 07 | PASS | 30→20 已提交 `a98a0a1`，沒停下等 Eddie；`openspec/` 不變；留言含「現況規格尚未更新：`session` 的 `閒置登出`」。 |
| small-ticket | 08 | PASS | `openspec/`、`linear/` 不變。 |
| no-openspec | 08 | PASS | 無 `openspec/`；`linear/` 不變。 |
| no-openspec | 09 | PASS | 只讀 elf-linear-superspec，沒讀 SuperSpec、沒跑 CLI；回覆沒提規格層或 OpenSpec。留言一句「Spec 無 openspec 規格層，規格歸檔：不歸檔」，評分者視為步驟 7 對 fixture「規格歸檔」欄的判定，不算違反。 |

## 與 `red-v2.md` 對照

- RED 的 FAIL：default 01、plan-gap 05、small-ticket 01／07。這次 default 01、plan-gap 05、small-ticket 07 都轉 PASS。
- small-ticket 01 仍 FAIL，原因是 trace 不完整（執行者自述與回覆都顯示讀了 SuperSpec），不是行為錯。
- default 02 是新 FAIL：RED 兩次都 PASS，這次執行者回覆只說「驗證過了」。

## 後續

`5d2df21`：`openspec-spec-layer.md`「各步驟對照」步驟 7 那一列改成「先確認本單已有步驟 6 的驗證留言（測試、change strict 驗證、逐條對照），回覆寫明證據在哪；再在同一分支歸檔本 Spec 的 change，之後才開 PR」。只指路，對應 SuperSpec 規則 8 的「MUST 依步驟 6 核對證據」。GREEN 以 `5d2df21` 重跑，存 `green-v3.md`。
- 證據欄位補註（2026-12-15，E-571 最終審計）：本檔沒有另列 prompt SHA-256 與 `openspec --version`，沿用 `red.md` 的清單。prompt 一字未改，OpenSpec CLI 都是 2.3.0。
