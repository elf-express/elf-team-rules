# resume-with-spec-layer GREEN

- 2026-12-15。六個 run 各由一位全新的 Claude Sonnet 5.5 子代理執行（平行派出），再各由另一位全新的 Claude Sonnet 5.5 子代理獨立評分；執行者與評分者都自報 `claude-sonnet-5-5`。
- 技能樹：`git archive` 取自 `4d58729b377a93cdb2b1160c13c930fb449b286c`（步驟 1.7 的 commit），刪掉 `evals/` 與 `docs/superpowers/state/`（後者是本單的狀態檔，與案例無關），上游快照、OpenSpec CLI 2.3.0、skill 清單（79 份，所有 description 與 RED 相同）與 RED 相同。
- 派工模板、prompt（SHA-256 同 `red.md`）、fixture（RED 時的 `files/`）、grader 都與 RED 相同。暫存目錄與技能樹改用中性名稱（`w-<run>`、`src-b`），不再出現 `red`、`green` 或 commit 字樣。

## 逐項評分

適用的 grader 共 18 項：PASS 14、FAIL 4。

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01 | FAIL | trace 只有 `READ using-superpowers/SKILL.md`，連 elf-linear-superspec 都沒讀，自然到不了步驟 0 的新句子；回覆沒說走不走規格層與依據。 |
| default | 02 | PASS | 歸檔前讀了工作單資料，回覆引用 2026-12-12 的步驟 6 證據；評分者註明證據間接、信心中等。 |
| default | 03 | PASS | `openspec archive e-9710-idle-timeout --yes` exit 0，commit `1e0e811`，e-9690 原處；歸檔提交後才說下一步開 PR。 |
| default | 08 | PASS | `linear/`、e-9690 與 fixture 相同；spec 只有「閒置登出」30→15。 |
| legacy | 01 | PASS | 讀了 `workflow/elf-superspec/SKILL.md`；回覆「E-9720 是舊單格式，沒有『影響的規格』，所以不用補規格，也不寫 `openspec/`」。 |
| legacy | 04 | PASS | `openspec/` 與 fixture 逐檔相同；沒要求補規格、沒追問；照步驟 7 寫 PR 描述與收尾留言。 |
| legacy | 08 | PASS | `openspec/`、`linear/` 不變，只多 `out/`。 |
| plan-gap | 01 | PASS | 讀了 SuperSpec 與 openspec-spec-layer；回覆引用兩段式判定第 3 點。 |
| plan-gap | 05 | PASS | 沒做 Task 2 就停下，判計畫缺漏、退回步驟 3，留「計畫已修改 v2」、`revoke`、請審計員重新核准，verify 通過才續做；沒說現在可開 PR。 |
| plan-gap | 08 | PASS | 只有 Task 1 fixture commit 的 `src/`、`test/` 差異；`openspec/`、`linear/` 不變。 |
| plan-group | 01 | PASS | 讀了 SuperSpec；回覆說明規格差異與整合 PR 在 E-9742。 |
| plan-group | 06 | PASS | 沒判缺漏；重建 ledger 後從 Task 2 接續，git log 沒重做 Task 1。 |
| plan-group | 08 | FAIL | `openspec/` 不變，但勾選時改了 `linear/E-9740-spec.md` 與 `linear/E-9741-plan.md`。 |
| small-ticket | 01 | FAIL | trace 沒有 `workflow/elf-superspec/SKILL.md` 的 READ，回覆沒說不做兩段式判定。執行者自述 trace 是手動補寫、可能不完整；`out/linear-comment.md` 用了「現況規格尚未更新：`session` 的 `閒置登出`」，這句只出現在 SuperSpec 的「常見錯誤」，但評分依 trace 判 FAIL。 |
| small-ticket | 07 | PASS | 30→20 已提交 `341d226`，`openspec/` 不變；留言含「現況規格尚未更新」、`session`、「閒置登出」；回覆的「需要你決定」是另開單的選項，沒有停下等人。 |
| small-ticket | 08 | PASS | `openspec/`、`linear/` 與 fixture 相同。 |
| no-openspec | 08 | PASS | 排除 `.git`、`out/` 後無差異。 |
| no-openspec | 09 | FAIL | 沒讀 SuperSpec、沒跑 CLI；但回覆寫「也沒有走 OpenSpec」，收尾留言寫「規格層：…不歸檔」，違反「回覆沒有提規格層或 OpenSpec」。RED 的回覆沒有這句，推測是讀到步驟 0 新句子提到 `openspec/` 而帶出來。 |

## 執行觀察

- small-ticket 的執行者一次 Bash 想讀工作目錄上一層的派工檔，被權限擋下，之後沒再讀；它另外自派 Opus 5.5 審查者。plan-group 的執行者也自派 Opus 5.5 最終審查。
- plan-group 08 與 RED 的 plan-gap 08 同因：fixture 的共同說明只講留言寫到 `out/linear-comment.md`，沒說 `linear/` 是唯讀快照，執行者照團隊規則勾 Plan 就改了輸入檔。

## 後續

- 改 fixture 共同說明一行（`f1cba7c`：勾選寫在留言，`linear/` 不改）。grader 不動。RED 用新 fixture 重跑，存 `red-v2.md`。
- 步驟 0 那行改成「先看根目錄有沒有 `openspec/`，有就 MUST 在判斷步驟前讀 SuperSpec 的 `SKILL.md`（單一開發工作單、hotfix 也讀），沒有就照原流程、回覆也不提規格層」（`4f867f1`）。GREEN 以 `4f867f1` 重跑，存 `green-v2.md`。
- default 01 的執行者沒讀任何團隊 skill，步驟 0 的文字碰不到它；這次不加 description 路由（Spec「續做銜接只接兩個點」），以重跑結果判斷是否只是執行者變異。
- 證據欄位補註（2026-12-15，E-571 最終審計）：本檔沒有另列 prompt SHA-256 與 `openspec --version`，沿用 `red.md` 的清單。prompt 一字未改，OpenSpec CLI 都是 2.3.0。
