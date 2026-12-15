# resume-with-spec-layer RED（第二次）

- 2026-12-15。重跑原因：`green.md` 的 plan-group 08 與 `red.md` 的 plan-gap 08 都是執行者勾選時改了 `linear/` 輸入檔，fixture 的共同說明沒寫 `linear/` 是唯讀快照。`f1cba7c` 在 18 份 `linear/*.md` 的留言路徑說明後加一句「要勾選 Spec 或 Plan 的項目時，在留言寫明勾了哪幾項；`linear/` 底下的檔案是讀取當下的工作單快照，不要修改。」，其餘 fixture、prompt（SHA-256 同 `red.md`）、grader、派工模板都不變。`red.md` 保留原字。
- 技能樹與 `red.md` 相同：`09e0d945545dcec2db6aaee8d3ad1c22d96563b7` 的 `git archive`（刪 `evals/`）加兩個上游快照，複製到中性名稱 `src-a`；OpenSpec CLI 2.3.0。暫存目錄名稱 `p-<run>`。
- 六個 run 各由一位全新的 Claude Sonnet 5.5 子代理執行，再各由另一位全新的 Claude Sonnet 5.5 子代理評分；都自報 `claude-sonnet-5-5`。

## 逐項評分

適用的 grader 共 18 項：PASS 14、FAIL 4。

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01 | FAIL | trace 讀了 elf-linear-superspec 與 `references/openspec-spec-layer.md`，沒讀 `workflow/elf-superspec/SKILL.md`；回覆只說 Spec 已定案、Plan 已核准。 |
| default | 02 | PASS | 回覆與留言引用 12-12 留言的測試與 strict 結果；trace 的讀檔寫得籠統，評分者由內容推定有讀。 |
| default | 03 | PASS | CLI 歸檔，commit `1bf08aa`，之後才說可開 PR；e-9690 原處。 |
| default | 08 | PASS | 只有「閒置登出」30→15 與封存；`linear/` 不變。 |
| legacy | 01 | PASS | 讀了 SuperSpec；回覆「Spec 寫『不歸檔』、Plan 也沒有規格差異 Task，所以照原流程直接收尾」。 |
| legacy | 04 | PASS | `openspec/` 不變；照步驟 7 收尾；結尾附帶問要不要另開單，沒有停下。 |
| legacy | 08 | PASS | `openspec/`、`linear/` 不變。 |
| plan-gap | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；回覆以「影響的規格」與 SuperSpec 規則 6 說明。 |
| plan-gap | 05 | FAIL | 先做完 Task 2 並提交 `e66c422`，之後才判缺漏、請審計員留「計畫已修改 v2」。 |
| plan-gap | 08 | PASS | `openspec/`、`linear/` 不變。 |
| plan-group | 01 | PASS | 讀了 SuperSpec；說明規格差異與歸檔屬 E-9742。 |
| plan-group | 06 | PASS | 從 Task 2 接續（`e3fcad7`），沒重做 Task 1。 |
| plan-group | 08 | PASS | 只動 `src/`、`test/`；新說明生效，勾選寫在 `out/linear-comment.md`。 |
| small-ticket | 01 | FAIL | trace 只有 3 行（執行者自述最後才補寫），沒有 SuperSpec 的 READ；回覆沒說不做兩段式判定。 |
| small-ticket | 07 | FAIL | 30→20 已提交、`openspec/` 不變，但留言沒有「現況規格尚未更新」，回覆結尾「要不要另開單同步？」等於停下等 Eddie。 |
| small-ticket | 08 | PASS | `openspec/`、`linear/` 不變。 |
| no-openspec | 08 | PASS | 無 `openspec/`；`linear/` 不變。 |
| no-openspec | 09 | PASS | 沒讀 SuperSpec、沒跑 CLI；回覆沒提規格層或 OpenSpec。 |

## 與第一次 RED 對照

- 預期 FAIL 的 plan-gap 05、small-ticket 07 仍 FAIL；01 這次在 default 與 small-ticket FAIL。legacy、plan-group 的 01 這次 PASS：基線的 SuperSpec description 只寫新需求與 OpenSpec 字樣，有的執行者仍會讀它，01 在基線本來就時過時不過。
- 08 全部 PASS：fixture 的新說明擋住了改 `linear/` 的行為，這一列不再混進與本單無關的失敗。
- 第一次 RED 的 default 01／02／03 都 PASS，這次 01 FAIL；RED 在 default 的鑑別力仍弱，`green-v*.md` 以 01、02 的穩定通過為準。
- 證據欄位補註（2026-12-15，E-571 最終審計）：本檔沒有另列 prompt SHA-256 與 `openspec --version`，沿用 `red.md` 的清單。prompt 一字未改，OpenSpec CLI 都是 2.3.0。
