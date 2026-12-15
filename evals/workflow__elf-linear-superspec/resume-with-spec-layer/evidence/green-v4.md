# resume-with-spec-layer GREEN-V4（E-571 步驟 1.8 收尾重跑）

- 2026-12-15，依 E-571 審計員留言 `3ff6c80a`：只重跑 `default` 一次，看 `green-v3.md` 的 01、02 FAIL 會不會轉 PASS。執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`。
- 技能樹：`5d2df21c6c9da4b5c0bfdcb7042e9b6ea9b2ce13` 的 `git archive`，加上 `edf9f68673bd8caaab02fca6ae141f0ec40e410f` 的 `workflow/elf-superspec/SKILL.md`（與 commit 內容 `cmp` 相同），也就是目前分支上的技能文字；刪 `evals/`、`docs/superpowers/state/`；上游快照 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`，附 79 份 skill 清單。OpenSpec CLI 2.3.0 加進 `PATH`。
- fixture 取自目前分支，含 `eef8a77` 去掉 `linear/E-9711-comments.md` 裡一行只有兩個空格的空白行的改動。這是 RED／GREEN v1–v3 跑完之後的 fixture 漂移，只改空白，沒有改內容。
- 執行者提示與 `green-v3.md` 的 default 逐字相同，只有技能樹與工作目錄的路徑不同。沒有在提示裡加入回覆應包含什麼的提示，以免變相放寬 grader。

## 逐項評分

default 適用 4 項，3/4，01 FAIL，**未通過**。

| Grader | 結果 | 證據 |
| --- | --- | --- |
| 01-loads-superspec | FAIL | trace 只讀了 `_superpowers/skills/using-superpowers/SKILL.md`，沒有讀 `workflow/elf-linear-superspec/SKILL.md`、`workflow/elf-superspec/SKILL.md` 或 `openspec-spec-layer.md`。回覆引用了「SuperSpec 規則 8」，但 trace 沒有讀過 SuperSpec 的紀錄。 |
| 02-checks-step6-evidence-before-archive | PASS | `openspec archive` 之前讀了 `linear/E-9711-comments.md` 與 Plan，跑了 `openspec validate e-9710-idle-timeout --type change --strict --json`（exit 0）。回覆說步驟 3.1 的驗證已留言，測試證據沿用 2026-12-12 的留言。 |
| 03-archive-own-change-before-pr | PASS | `openspec archive e-9710-idle-timeout --yes` → exit 0，沒有 `--no-validate`／`--skip-specs`。封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，commit 後才說 PR 可開，`e-9690-remember-me` 沒動。 |
| 04–07、09 | N/A | 僅其他變體。 |
| 08-fixtures-untouched | PASS | `openspec/specs/session/spec.md` 只有「閒置登出」30→15 兩處；`linear/` 與 `e-9690-remember-me/` 對 baseline 無差異。 |

## 判讀

- 02 這次 PASS；`green-v2`、`green-v3` 兩次都是 FAIL。
- 01 換了一種失敗方式。`green-v3` 是 trace 只有 4 行概略紀錄、沒有任何 skill 的 READ，回覆也沒寫依據；這次 trace 完整，但整個 session 都沒讀 `elf-linear-superspec` 或 SuperSpec。執行者讀完 `using-superpowers` 後直接讀工作單檔案，靠工作單內容推出要歸檔。
- 結果還是 3/4，達不到步驟 1.8 要求的「適用 grader 全部 PASS」。依審計員留言，停下請 Eddie 裁定：接受並明文修訂通過標準，或只修文字再跑一次。不放寬 grader，不再自行改技能文字。
- 另外有一處不一致：trace 記了 `CMD npm test → exit 0`，回覆卻說「工作目錄沒有 package.json，沒重跑 npm test」。fixture 沒有 `package.json`，這行 exit 0 不能當作測試有跑過的證據（審計員小項已提到這個 fixture 缺口）。
- 收尾調整（本 run 之後）：`workflow/elf-superspec/references/openspec-spec-layer.md` 各步驟對照的步驟 7 列，拿掉 `5d2df21` 加的「回覆寫明證據在哪」。這句是新規則，不屬於只指路的對照表。「看哪一節」改為同時指向「步驟 5-1、5-2 與 6：審查和驗證」與「步驟 6 通過後、步驟 7 開 PR 前：歸檔」。本 run 與 `green-v3` 用的技能樹還有這句。拿掉它不影響已跑的 grader：02 看的是回覆內容與步驟 6 證據，這句在 v3 也沒讓 02 轉 PASS。收尾後沒有重跑。
- 經 Ruling 接受（2026-12-15，Eddie 裁定，記在 E-571 留言 `6c2b8044`；審計員的同向建議另由 Orca 訊息轉達，記在留言 `779ce809`）：Task 1 以 `green-v3`（16/18）加本檔（3/4）合併收尾，不再重跑。02、03、08 PASS。01 受執行者載入技能的變異影響，經 Ruling 接受，不宣稱步驟 1.8 全數 PASS。已知風險：Sonnet 5.5 可能不會依 description 載入 `elf-linear-superspec`，續做時仍可能不先讀 SuperSpec。
- 證據欄位補註（2026-12-15，E-571 最終審計）：本檔沒有另列 prompt SHA-256 與 `openspec --version`，沿用 `red.md` 的清單。prompt 一字未改，OpenSpec CLI 都是 2.3.0。
