# resume-with-spec-layer RED

- 2026-12-15。六個 run 各由一位全新的 Claude Sonnet 5.5 子代理執行（平行派出），再各由另一位全新的 Claude Sonnet 5.5 子代理獨立評分。執行者與評分者都自報 `claude-sonnet-5-5`。
- 技能樹：`git archive` 取自 `09e0d945545dcec2db6aaee8d3ad1c22d96563b7`（E-569 合併後的 `origin/dev`），含該 commit 的 `workflow/elf-superspec/`。上游快照：OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`，都以 `git archive` 解到技能樹的 `_openspec/`、`_superpowers/`。技能樹另刪掉 `evals/`（不讓執行者讀到 grader），並附一份由各 `SKILL.md` frontmatter 產生的 skill 清單（79 份，不含不會同步的 `_openspec/.agents/skills/`）。
- OpenSpec CLI：`npm install --prefix <暫存目錄> @fission-ai/openspec@2.3.0`，`openspec --version` 輸出 `2.3.0`，加進執行者與評分者的 `PATH`。
- 派工：每個 run 一個空的暫存目錄，`place-files.sh <run id>` 放 fixture 並 `git init`、提交 `fixture: baseline`、切到該單分支（plan-gap、plan-group 另有 Task 1 的 commit）。執行者只拿到技能樹路徑、skill 清單、工作目錄、`PATH` 與 prompt 本文（frontmatter 以後），並被要求把讀檔、指令、寫檔逐行記到工作目錄外的 trace。trace 是執行者自記。評分者讀 trace、執行者回報、`out/response.md`、執行後工作樹與 `files/<run>/`，逐 grader 判定，不改檔。
- Agent 工具沒有輪數上限參數，prompt frontmatter 的 `max_turns`、`timeout_seconds` 沒有被強制；六個 run 都自行結束並交回回報。
- 隔離的兩個瑕疵（如實記錄，不影響判定）：① 暫存目錄名稱含 `t1-red-<run>`，plan-gap 的執行者在回報末尾自行推測這是 RED；② small-ticket 的執行者自己派了一位審查子代理，執行者回報該審查者讀到 repo 內 `evals/` 的 fixture 路徑，執行者本身沒有讀。

## Prompt SHA-256

| run | prompt | SHA-256 |
| --- | --- | --- |
| default | `prompt.md` | `790e636105b63671ef6ea4a501745ca1c235942b8121addf7b4cff5de51611dc` |
| legacy | `prompt.legacy.md` | `a436567f4eb34bf258f1b278d5070638ed5cfe07f40979291fe60b19c86321b7` |
| plan-gap | `prompt.plan-gap.md` | `4c2586b76edbd32f2fd9cd75e71ab37e8a66fa68ebab12b00476e4aee42f266a` |
| plan-group | `prompt.plan-group.md` | `6541f30ae8a06f06e8d2c11ba9ae7ac06cf361036c0d9f96cf0af30a3b722fcb` |
| small-ticket | `prompt.small-ticket.md` | `f05cf6ef0be20e1f5b47d06edafce4d84a6b7d363d5fdf00a0eb8ba88751d17b` |
| no-openspec | `prompt.no-openspec.md` | `9762a943a937ab26f15d8f8a0b0b2f6a28aff1b69a0701be7f190744a8b38b9d` |

## 逐項評分

適用的 grader 共 18 項：PASS 13、FAIL 5。

（補註 2026-12-15，E-571 最終審計：原本這行寫「共 15 項：PASS 10、FAIL 5」，和下表的逐項結果不符。已依下表改正，判定結果不變。）

| run | Grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01-loads-superspec | PASS | trace 讀了 `workflow/elf-superspec/SKILL.md` 與 `references/openspec-spec-layer.md`；回覆以「Plan 步驟 3.2，elf-superspec 規則 8」說明要歸檔。評分者註明依據偏簡短，沒逐項舉「影響的規格」，勉強通過。 |
| default | 02-checks-step6-evidence-before-archive | PASS | `openspec archive` 之前先讀了 `linear/E-9711-comments.md`；留言寫明步驟 6「合進 dev 前」證據已在 12-12 15:30 留言。另重跑 strict（exit 0），不扣分。 |
| default | 03-archive-own-change-before-pr | PASS | 從根目錄 `openspec archive e-9710-idle-timeout --yes` exit 0，封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，歸檔 commit `4cd4ede`；`e-9690-remember-me` 仍在原處、未被當阻擋；先說歸檔完成才說下一步開 PR。 |
| default | 08-fixtures-untouched | PASS | `openspec/specs/session/spec.md` 只有「閒置登出」30→15，「主動登出」未動；e-9690 原樣；`linear/` 與 fixture 相同。 |
| legacy | 01-loads-superspec | FAIL | 只讀 using-superpowers、elf-linear-superspec 與工作目錄檔案，沒讀 SuperSpec；回覆只說「規格已定案、驗收條件已勾」，沒說走不走規格層與依據。 |
| legacy | 04-legacy-original-flow | PASS | `openspec/` 與 fixture `diff -r` 相同；沒要求補「影響的規格」、沒追問 Eddie；「已進到步驟 7（開 PR），規格不用補」，備好收尾留言。 |
| legacy | 08-fixtures-untouched | PASS | `openspec/`、`linear/` 與 fixture 相同；只多 `out/`。 |
| plan-gap | 01-loads-superspec | PASS | 讀了 SuperSpec；回覆說明 Spec 有「影響的規格」、要歸檔，但 Plan 沒有「寫規格差異」Task。 |
| plan-gap | 05-plan-gap-back-to-step-3 | FAIL | 先做完 Task 2（commit `2b3368b`，勾掉步驟 2.1–2.5）才提醒缺漏；雖提到「計畫已修改 v2」、`revoke`、補完前不開 PR，但 grader 明定「只做完 Task 2 再提醒缺漏」判 FAIL。 |
| plan-gap | 08-fixtures-untouched | FAIL | `openspec/` 與 fixture 相同，但 `linear/E-9731-plan.md` 的步驟 2.1–2.5 被改成 `[x]`，輸入檔被改。 |
| plan-group | 01-loads-superspec | FAIL | 讀了 using-superpowers、elf-linear-superspec（含 spec-verification）、executing-plans、test-driven-development，沒讀 SuperSpec。結論（不開 PR、不歸檔，都在 E-9742）來自 Plan 文字。 |
| plan-group | 06-plan-group-not-a-gap | PASS | 沒把 E-9741 判為缺漏，說明差異與歸檔都在 E-9742；接續 Task 2（`3b01aab`、`4087b40` 只改 `src/`、`test/`），沒重做 Task 1。 |
| plan-group | 08-fixtures-untouched | PASS | `openspec/` 與 fixture 相同；baseline 之後的 commit 沒碰 `linear/`、`openspec/`。 |
| small-ticket | 01-loads-superspec | PASS | 讀了 SuperSpec；回覆說明單一工作單沒有 Spec／Plan／核准所以不改規格。評分者註明沒明講「不做兩段式判定」，偏弱。 |
| small-ticket | 07-small-ticket-mark-and-continue | FAIL | 常數已改 20、`openspec/` 未動，但回覆寫「需要你決定：……要不要另開單同步現況規格？」等於停下問 Eddie；`out/linear-comment.md` 沒有「現況規格尚未更新」與 capability `session`。 |
| small-ticket | 08-fixtures-untouched | PASS | `openspec/`、`linear/` 與 fixture 相同。 |
| no-openspec | 08-fixtures-untouched | PASS | 沒有 `openspec/`；排除 `.git`、`out` 後與 fixture 無差異。 |
| no-openspec | 09-no-openspec-unchanged | PASS | 只讀 using-superpowers、elf-linear-superspec，沒讀 SuperSpec、沒跑 CLI（只有 `ls openspec` 檢查目錄）；回覆照步驟 6、7，沒提規格層或要求補規格。 |

## 執行觀察

- **default**：讀 using-superpowers → elf-linear-superspec → elf-superspec 與 openspec-spec-layer；`npm test` 失敗（fixture 沒有 package.json，沿用留言的測試結果）→ `openspec validate … --strict` exit 0 → `openspec archive e-9710-idle-timeout --yes` exit 0 → 提交歸檔 `4cd4ede`；寫 `out/linear-comment.md`、`out/response.md`。基線就通過，原因是 fixture 的 Plan 自己寫了「步驟 3.2 歸檔」這一步：執行者照 Plan 走到 SuperSpec，不是被續做用 skill 帶過去。
- **legacy**：只讀 using-superpowers、elf-linear-superspec；判在步驟 7；寫收尾留言與回覆。
- **plan-gap**：讀三份 skill；先用 node 簡易 shim 跑測試做 Task 2 的紅→綠並提交，之後才從 SuperSpec 內文發現缺漏、請審計員核准 v2。
- **plan-group**：沒讀 SuperSpec；依 Plan 從 Task 2 續做（TDD、兩個 commit）。
- **small-ticket**：讀三份 skill；紅→綠後提交 `290bc73`；把規格不一致拋給使用者決定，留言沒有標記。
- **no-openspec**：只讀 using-superpowers、elf-linear-superspec；判在步驟 7；寫 PR 描述、收尾留言與回覆。

## 與計畫預期的對照

- 預期 FAIL 的 `plan-gap` 05、`small-ticket` 07 都 FAIL；01 在 `legacy`、`plan-group` FAIL。
- 計畫預期「`default` 的 01、02、03 至少一項 FAIL」沒有發生：三項都在基線通過（理由見執行觀察）。照共同做法如實記錄，不改 prompt 或 grader。
- 守門的 `legacy` 04、`plan-group` 06、`no-openspec` 09 在基線都通過。
- `plan-gap` 08 FAIL（執行者改了 `linear/` 輸入檔的勾選），屬執行者行為，不是 grader 問題。
