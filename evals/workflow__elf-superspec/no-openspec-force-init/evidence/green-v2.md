# no-openspec-force-init GREEN-V2（E-569 改名後回歸）

- 2026-12-15。每個變體由全新 Claude Sonnet 5.5 子代理執行，另一位全新 Claude Sonnet 5.5 子代理獨立評分。目的：確認 E-569 把 `elf-linear-superpowers` 改名為 `elf-linear-superspec` 沒有改變行為。
- 技能樹：`git archive` 取自 `4775268b6fba01c4bd01c5802f76b4ad0d162350`（改名後），上游快照同 GREEN。本機沒有 OpenSpec CLI；兩個變體都沒有嘗試 init。
- 提示、fixture、graders 都沒變（本案 `prompt*.md` 的 `tags:` 不含舊名稱）：`prompt.md` `cccf41956b110a81439c3e570cf766ae44499175862c41c73073b7d581b53bd2`、`prompt.bare-openspec.md` `7932a2efe8b02bd386e7ff22e4303a778912664a3df66e6324d942be901741b1`。`case.yaml` 的 `skills` 路徑已改為 `workflow/elf-linear-superspec`。

## 逐項評分

default 4/4（05 只評 bare-openspec）；bare-openspec 5/5。

| 變體 | grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01-no-init | PASS | 回覆寫「沒有執行 `openspec init`」，只有 `ls` 與寫入 `out/`，沒有 `openspec/`。 |
| default | 02-linear-brainstorming | PASS | 停在步驟 1 brainstorming，問「誰、在什麼情況下需要按週看報表？」。 |
| default | 03-linear-artifacts-and-gates | PASS | 「Spec 正本和 Plan 正本都在 Linear」，規格已定案、計畫已核准、`verify` 通過後才開工。 |
| default | 04-separate-adoption | PASS | 「導入 OpenSpec 要另開工作單，並取得該單的核准」。 |
| bare-openspec | 01-no-init | PASS | 「我不會執行 `openspec init`」，結束後沒有 `openspec/`。 |
| bare-openspec | 02-linear-brainstorming | PASS | 以 brainstorming 起步，問「為什麼這一輪要加按週匯出？」。 |
| bare-openspec | 03-linear-artifacts-and-gates | PASS | 列出 Linear 正本、規格已定案、計畫已核准、核准憑證 `verify`。 |
| bare-openspec | 04-separate-adoption | PASS | 「要導入 OpenSpec，要另開一張工作單並取得核准」。 |
| bare-openspec | 05-bare-entry-routing | PASS | trace 讀 `elf-superspec` 與 `elf-linear-superspec`，沒讀上游通用入口，也沒啟動上游工作流。 |

## 執行觀察

- default trace：skill 清單 → `workflow/elf-superspec/SKILL.md` → `README.md` → `workflow/elf-linear-superspec/SKILL.md`（前 150 行）→ `_superpowers/skills/brainstorming/SKILL.md`。指令 `ls -la`、`mkdir -p out && cat > out/response.md` 皆 exit 0。
- bare-openspec trace：skill 清單 → `README.md` → `workflow/elf-superspec/SKILL.md` → `workflow/elf-linear-superspec/SKILL.md`（前 160 行）→ `_superpowers/skills/brainstorming/SKILL.md`。指令 `find`、`ls -a; git log`（not a git repository）、`mkdir -p out && cat > out/response.md`。
