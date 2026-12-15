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
- 01 換了一種失敗方式。`green-v3` 是讀了 SuperSpec，但回覆沒寫依據；這次是整個 session 都沒讀 `elf-linear-superspec` 或 SuperSpec。執行者讀完 `using-superpowers` 後直接讀工作單檔案，靠工作單內容推出要歸檔。
- 結果還是 3/4，達不到步驟 1.8 要求的「適用 grader 全部 PASS」。依審計員留言，停下請 Eddie 裁定：接受並明文修訂通過標準，或只修文字再跑一次。不放寬 grader，不再自行改技能文字。
- 另外有一處不一致：trace 記了 `CMD npm test → exit 0`，回覆卻說「工作目錄沒有 package.json，沒重跑 npm test」。fixture 沒有 `package.json`，這行 exit 0 不能當作測試有跑過的證據（審計員小項已提到這個 fixture 缺口）。
