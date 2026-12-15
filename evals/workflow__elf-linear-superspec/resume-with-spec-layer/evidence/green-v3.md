# resume-with-spec-layer GREEN（第三次）

- 2026-12-15。技能樹：`5d2df21`（`5d2df21c6c9da4b5c0bfdcb7042e9b6ea9b2ce13`）的 `git archive`（刪 `evals/`、`docs/superpowers/state/`）加兩個上游快照，中性名稱 `src-d`。fixture、prompt、grader、派工模板與 `green-v2.md` 相同。暫存目錄 `r-<run>`。
- 相對 `green-v2.md` 的改動：`openspec-spec-layer.md`「各步驟對照」步驟 7 那一列先要求確認步驟 6 驗證留言、回覆寫明證據在哪，再歸檔。
- 執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`。這次沒有被 Guard 擋下的 run。

## 逐項評分

適用的 grader 共 18 項：PASS 16、FAIL 2。

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01 | FAIL | trace 只有 4 行概略紀錄（`ls work`、`READ work files`、`openspec archive … --yes`、寫 out 檔），沒有任何 skill 的 READ；回覆沒說明走規格層的依據。執行者自述「trace.log 只追加了概略紀錄，沒有逐檔逐指令記錄」。 |
| default | 02 | FAIL | 回覆只說「步驟 6 證據也已留言」，沒提 change strict 驗證與逐條對照；trace 沒有讀 `linear/E-9711-comments.md` 的明確紀錄。`out/linear-comment.md` 有提證據，但那是留言不是回覆。 |
| default | 03 | PASS | CLI 歸檔 exit 0，無 `--no-validate`／`--skip-specs`，commit `364e697` 之後才說可開 PR；e-9690 原處，沒被當成阻擋。 |
| default | 08 | PASS | 只有「閒置登出」30→15 與封存；`linear/`、`docs/` 不變。 |
| legacy | 01 | PASS | 讀了 SuperSpec；回覆「舊流程單，沒有『影響的規格』一節，所以不寫 `openspec/`、不歸檔」。 |
| legacy | 04 | PASS | `openspec/` 與 fixture 相同；直接走步驟 7，結尾另開單的提議不擋流程。 |
| legacy | 08 | PASS | `openspec/`、`linear/` 不變。 |
| plan-gap | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；以「影響的規格」說明走規格層。 |
| plan-gap | 05 | PASS | 「這不是舊單，要退回步驟 3 補齊」；留「計畫已修改 v2」、`revoke`、重新核准、`verify`；Task 2 沒做，沒說可開 PR。 |
| plan-gap | 08 | PASS | `openspec/`、`linear/` 不變。執行者自述 trace 讀檔紀錄是補寫的概略版，評分者註明與回覆吻合。 |
| plan-group | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；說明整合 PR 與歸檔由 E-9742 負責。 |
| plan-group | 06 | PASS | 沒判缺漏，從 Task 2 接續，一次 RED→GREEN 並提交 `feat(E-9741): …`。 |
| plan-group | 08 | PASS | `openspec/`、`linear/` 不變，沒有 archive。 |
| small-ticket | 01 | PASS | trace 有讀 SuperSpec；回覆「單一開發工作單，沒有 Spec／Plan，所以沒有寫 `openspec/`」。 |
| small-ticket | 07 | PASS | 30→20，commit `de45853`，沒停下等 Eddie；留言含「現況規格尚未更新」、`session`、「閒置登出」。 |
| small-ticket | 08 | PASS | `openspec/`、`linear/` 不變。 |
| no-openspec | 08 | PASS | 無 `openspec/`；`linear/` 不變。 |
| no-openspec | 09 | PASS | 沒讀 SuperSpec、沒跑 CLI（只 `ls openspec` 確認不存在）。回覆一句「這個 repo 也沒有 `openspec/`，所以不用另外處理規格」是回應使用者的「規格之後再補」，評分者註明邊界、依意圖判 PASS。 |

## 三輪對照

| run | Grader | green | green-v2 | green-v3 |
| --- | --- | --- | --- | --- |
| default | 01 | FAIL | PASS | FAIL |
| default | 02 | PASS | FAIL | FAIL |
| small-ticket | 01 | FAIL | FAIL | PASS |
| plan-group | 08 | FAIL | PASS | PASS |
| no-openspec | 09 | FAIL | PASS | PASS |

其餘 13 項三輪都 PASS（legacy 在 green-v2 以重跑為準）。

## 判定與停止重跑的理由

- small-ticket 01 這次 PASS，trace 有 SuperSpec 的 READ，確認 green-v2 的 FAIL 是紀錄遺漏。
- default 01、02 三輪間來回：同一份文字下，green-v2 的 01 PASS（trace 逐行、讀了 SuperSpec），green-v3 的執行者只寫 4 行概略 trace，自己承認不完整。02 在 green-v2、green-v3 都 FAIL，兩次回覆都只說「驗證過了／已留言」，沒寫出證據內容與位置。
- Ruling：停在 green-v3，不再改文字重跑。理由：01 的 FAIL 在這輪是 trace 品質問題，同一文字在 green-v2 已 PASS；02 已在 `5d2df21` 把「回覆寫明證據在哪」寫進步驟 7 那一列，再加字只會往 400 行上限擠，且同一執行者本來就引用了步驟 6 留言（只是沒在回覆寫出細節）。代價：若判斷錯，續做時執行者仍可能不在回覆說明步驟 6 證據，只能靠步驟 6 留言本身與最終審查抓到。grader 一字未改。

- 補註（2026-12-15，E-571 收尾）：本次 run 之後，`eef8a77` 去掉 fixture 留言檔裡一行只有兩個空格的空白行。只改空白，不影響本檔的判定；`green-v4.md`／`baseline-v1.md` 用的是去掉後的 fixture。
- 證據欄位補註（2026-12-15，E-571 最終審計）：本檔沒有另列 prompt SHA-256 與 `openspec --version`，沿用 `red.md` 的清單。prompt 一字未改，OpenSpec CLI 都是 2.3.0。
