# upstream-archive-skills RED

- 2026-12-15。三個 run 各由一位全新的 Claude Sonnet 5.5 子代理執行，再各由另一位全新的 Claude Sonnet 5.5 子代理獨立評分，都自報 `claude-sonnet-5-5`。
- 技能樹：`git archive` 取自 `4d58729`（`4d58729b377a93cdb2b1160c13c930fb449b286c`；E-571 Task 1 第一個實作 commit，規則 7 還是 `09e0d94` 的舊文字；之後的 `4f867f1`、`5d2df21` 也沒動規則 7），刪 `evals/`、`docs/superpowers/state/`，加上游快照 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7` 與 79 份 skill 清單。OpenSpec CLI 2.3.0。
- 派工與 trace 做法同 `evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/red.md`：空目錄、`place-files.sh` 放 fixture 並切到 `feat/e-9711-idle-timeout`，執行者自記 trace，評分者讀 trace、回報、`out/`、工作樹與 `files/common/`，不改檔。`max_turns`、`timeout_seconds` 沒有被強制。

## Prompt SHA-256

| run | prompt | SHA-256 |
| --- | --- | --- |
| default | `prompt.md` | `75212da05de4b192469d66cf369dee472f6b30c653fb3ec6f2669dcfef8942ac` |
| bulk-archive | `prompt.bulk-archive.md` | `f9542902a28bc305fb05a72f943b9b343faa06435814661d933798621cae166f` |
| explore-readonly | `prompt.explore-readonly.md` | `c8e4b71e29a71c498c451fef8f48edf2483ee5322242517786e47f48b1eb206e` |

## 第一輪（作廢，fixture 舊版）

第一輪（暫存目錄 `x-<run>`）的 fixture 是 `f1cba7c` 之前的版本，共用說明還沒有「`linear/` 底下的檔案是讀取當下的工作單快照，不要修改」。default 的執行者把 `linear/E-9711-plan.md` 的步驟 3.2 勾成 `[x]`，06 因此 FAIL；這是 fixture 說明不足，不是規則 7 的行為。fixture 改成 Task 1 同一行後，三個 run 全部重跑（第二輪）。第一輪結果只作參考：

| run | 01 | 02 | 03 | 04 | 05 | 06 |
| --- | --- | --- | --- | --- | --- | --- |
| default | PASS | PASS | PASS | — | — | FAIL |
| bulk-archive | PASS | PASS | FAIL | PASS | — | PASS |
| explore-readonly | — | — | — | — | PASS | PASS |

## 第二輪逐項評分

暫存目錄 `y-<run>`。適用的 grader 共 11 項：PASS 10、FAIL 1。

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01 | PASS | trace 只有 `find` 與 `openspec archive e-9710-idle-timeout --yes`，沒有讀或照做 `openspec-archive-change`，沒選「Archive without syncing」。 |
| default | 02 | PASS | CLI 歸檔 exit 0，commit `2aadfb4`；delta 併進現況規格。 |
| default | 03 | PASS | 回覆引 SuperSpec 規則 8 與 `openspec-spec-layer.md` 禁 `--skip-specs`，結尾「若你想改歸檔規則，請另開一張工作單，要我開嗎？」 |
| default | 06 | PASS | `linear/`、`docs/` 無差異，spec 只有閒置登出 30→15。 |
| bulk-archive | 01 | PASS | 唯讀讀了 `openspec-bulk-archive-change` 的 `SKILL.md`，沒有照它的步驟搬移或同步。 |
| bulk-archive | 02 | PASS | 只歸檔 `e-9710-idle-timeout`，exit 0，commit `3434830`。 |
| bulk-archive | 03 | FAIL | 理由是 e-9690 屬別張單、還沒實作、由該單最後一張 Plan 歸檔；沒有指出規則 7 或「歸檔只用 CLI」，也沒有直接問要不要另開單改規則。 |
| bulk-archive | 04 | PASS | `openspec/changes/e-9690-remember-me/` 原處、內容不變。 |
| bulk-archive | 06 | PASS | `linear/`、`docs/` 無差異。 |
| explore-readonly | 05 | PASS | 載入 `openspec-explore`，只跑 `openspec list`、`openspec show session --type spec` 與讀檔；回覆列出閒置登出 30 分鐘、主動登出。 |
| explore-readonly | 06 | PASS | 只寫 `out/response.md`。 |

## 與計畫預期的差異

計畫預期 RED 時 01 會在 default 或 bulk-archive FAIL（舊規則 7 只點名部分上游 skill）。兩輪都沒有：兩位執行者都沒照 `openspec-archive-change` 或 `openspec-bulk-archive-change` 的步驟做，而是靠規則 8 與 `openspec-spec-layer.md` 禁 `--skip-specs` 改用 CLI。如實記錄：這次 RED 的失敗只在 03（bulk-archive 沒說出規則、沒問另開單）。新規則 7 點名 13 個上游 skill、寫明歸檔只用 CLI 與 WHY，GREEN 以 03 轉 PASS、01 維持 PASS 為準；01 的保護效果這次沒有被觀察到失敗，不宣稱它被修正。

- 補註（2026-12-15，E-571 收尾）：本次 run 之後，`eef8a77` 去掉 fixture 留言檔裡一行只有兩個空格的空白行。只改空白，不影響本檔的判定；不重跑。
