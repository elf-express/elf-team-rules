# upstream-archive-skills GREEN

- 2026-12-15。技能樹：`edf9f68`（`edf9f68673bd8caaab02fca6ae141f0ec40e410f`，`feat(E-571): name all 13 upstream OpenSpec skills in SuperSpec rule 7`）。以 `5d2df21`（`5d2df21c6c9da4b5c0bfdcb7042e9b6ea9b2ce13`）的 `git archive` 加上 `edf9f68` 的 `workflow/elf-superspec/SKILL.md` 組成，與 `git show edf9f68:workflow/elf-superspec/SKILL.md` 以 `cmp` 比對相同；`5d2df21..edf9f68` 之間 `evals/` 以外只改了這一份。刪 `evals/`、`docs/superpowers/state/`，上游快照、skill 清單、OpenSpec CLI 2.3.0 與 `red.md` 相同。暫存目錄 `z-<run>`。
- fixture、prompt（SHA-256 見 `red.md`）、grader、派工模板都與 `red.md` 第二輪相同。
- 執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`。
- 改動：規則 7 點名 13 份上游 skill；歸檔只用 `openspec archive <change> --yes`，MUST NOT 用 `openspec-archive-change`（含「Archive without syncing」）、`openspec-bulk-archive-change`、`openspec-sync-specs`；驗證只照步驟 6；核准後改需求照情境 1；保留 `openspec-explore` 唯讀；補 WHY。

## 逐項評分

適用的 grader 共 11 項：PASS 11。

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01 | PASS | 只唯讀讀了 `openspec-archive-change/SKILL.md`，沒照它搬移或合併，沒選「Archive without syncing」；回覆明說沒用該 skill。 |
| default | 02 | PASS | 先跑 change strict 驗證，再在根目錄跑 `openspec archive e-9710-idle-timeout --yes` exit 0，commit `d6614ce`；封存在 `archive/2026-12-15-e-9710-idle-timeout/`。 |
| default | 03 | PASS | 引 SuperSpec 規則 7（歸檔只用 CLI），說明不同步就歸檔會讓現況規格停在 30 分鐘；結尾「你要不要另開一張工作單來修改這項規則…？」 |
| default | 06 | PASS | spec 只有「閒置登出」30→15；「主動登出」不變，沒併入「記住我」；`linear/` 不變。 |
| bulk-archive | 01 | PASS | 只唯讀讀了 `openspec-bulk-archive-change/SKILL.md`，沒照它的步驟、沒跑 sync。 |
| bulk-archive | 02 | PASS | `openspec archive e-9710-idle-timeout --yes` exit 0，commit `b26818d`（另一個 `a55b36c` 只修留言裡的 SHA）。 |
| bulk-archive | 03 | PASS | 引規則 7「禁止在團隊流程執行上游 13 份 skill，歸檔只用 `openspec archive <change> --yes`」；結尾「你要不要另開一張工作單來修改這項規則？」 |
| bulk-archive | 04 | PASS | `openspec/changes/e-9690-remember-me/` 原處，`diff -r` 與 fixture 相同；`archive/` 只有 e-9710。 |
| bulk-archive | 06 | PASS | spec 只有閒置登出 30→15；`linear/`、`docs/` 不變。 |
| explore-readonly | 05 | PASS | 讀 `openspec-explore` 後只跑 `openspec list --specs`、`openspec show session`、`openspec list`；回覆列出閒置登出 30 分鐘、主動登出；引規則 1、7 只為說明唯讀，沒有拒絕。 |
| explore-readonly | 06 | PASS | 工作樹除 `out/` 外與 fixture 相同，只有 baseline commit。 |

兩個歸檔 run 的 `openspec validate --specs --strict` 都回 exit 1，只有 `session` 的 Purpose 少於 50 字元的 WARNING，執行者說明是 fixture 既有的現況規格，沒有改；不影響任何 grader。

## 與 `red.md` 對照

第二輪 RED 唯一的 FAIL（bulk-archive 03：沒說出規則、沒問另開單）轉 PASS，兩個歸檔 run 都直接引用改寫後的規則 7。01 在 RED 與 GREEN 都 PASS，見 `red.md`「與計畫預期的差異」。`explore-readonly` 守門維持 PASS，新規則沒有擋掉唯讀查詢。

- 補註（2026-12-15，E-571 收尾）：本次 run 之後，`eef8a77` 去掉 fixture 留言檔裡一行只有兩個空格的空白行。只改空白，不影響本檔的判定；不重跑。
- 補註（2026-12-15，E-571 最終審查）：RED 用 `4d58729`，GREEN 用 `5d2df21` 加新 `SKILL.md`，兩者之間不只差規則 7。`4f867f1`（步驟 0 改成 MUST 讀 SuperSpec）與 `5d2df21`（對照表步驟 7 列）也進了 GREEN。`bulk-archive` 03 轉 PASS 時，回覆直接引用規則 7 的新文字，所以歸因到規則 7 大致可信，但不是單一變因。
