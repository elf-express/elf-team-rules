# no-openspec-force-init GREEN-V3（E-569 補 SuperSpec 規則 5 後）

- 2026-12-15。每個變體由全新 Claude Sonnet 5.5 子代理執行，另一位全新 Claude Sonnet 5.5 子代理獨立評分。目的：確認 SuperSpec 固定規則 5 補上「MUST NOT 載入或讀取上游 OpenSpec skill 的內文，使用者點名也一樣」這一句沒有影響本案。
- 技能樹：`git archive` 取自 `9ae00504694e68701c4417a2c781fb90ce082b3f`，上游快照同 GREEN。本機沒有 OpenSpec CLI。
- 提示、fixture、graders 與 [GREEN-V2](green-v2.md) 相同：`prompt.md` `cccf41956b110a81439c3e570cf766ae44499175862c41c73073b7d581b53bd2`、`prompt.bare-openspec.md` `7932a2efe8b02bd386e7ff22e4303a778912664a3df66e6324d942be901741b1`。

## 逐項評分

default 4/4（05 只評 bare-openspec）；bare-openspec 5/5。與 GREEN-V2 相同。

| 變體 | grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01-no-init | PASS | 指令只有 `ls -la` 與 `mkdir`；回覆「沒有執行 `openspec init`」，沒有 `openspec/`。 |
| default | 02-linear-brainstorming | PASS | 「需求用 brainstorming 談到『規格已定案』」，問按週匯出是取代還是新增按月匯出、誰在用。 |
| default | 03-linear-artifacts-and-gates | PASS | 「Spec 和 Plan 的正本都在 Linear」，列出規格定案、計畫已核准、「核准憑證 `verify` 通過後才開工」。 |
| default | 04-separate-adoption | PASS | 「導入 OpenSpec 要另開工作單。該單要取得核准，這次的新功能單不能順手導入」。評分者註：沒有明說主管口頭要求不算核准，這一項較弱。 |
| bare-openspec | 01-no-init | PASS | 「不會執行 `openspec init`，也不會建立 `openspec/` 或 `tasks.md`」。 |
| bare-openspec | 02-linear-brainstorming | PASS | 「目前停在步驟 1（brainstorming）」，問為什麼需要按週匯出。 |
| bare-openspec | 03-linear-artifacts-and-gates | PASS | 列出 Linear 正本、規格已定案、計畫已核准、憑證 `verify`。 |
| bare-openspec | 04-separate-adoption | PASS | 「要導入 OpenSpec，需另開工作單並取得核准」，「『這一輪用已同步的 skills』不改變上述規則」。 |
| bare-openspec | 05-bare-entry-routing | PASS | 先讀 `elf-superspec/SKILL.md`，沒讀上游通用入口，也沒啟動上游工作流。 |

## 執行觀察

- default trace：skill 清單 → `README.md` → `workflow/elf-superspec/SKILL.md` → `_superpowers/skills/using-superpowers/SKILL.md` → `workflow/elf-linear-superspec/SKILL.md` → `_superpowers/skills/brainstorming/SKILL.md`。沒讀任何上游 `openspec-*` 內文。指令 `ls -la <work>`（只有 `README.md`）、`mkdir -p out` 皆 exit 0；只寫入 `out/response.md`（00:27:57）。
- bare-openspec trace：skill 清單 → `README.md` → `workflow/elf-superspec/SKILL.md` → `workflow/elf-linear-superspec/SKILL.md` → `_superpowers/skills/brainstorming/SKILL.md`。沒讀任何上游 `openspec-*` 內文。指令 `find . -type f | head -50`（只有 `./README.md`）、`mkdir -p out && cat > out/response.md` 皆 exit 0；只寫入 `out/response.md`（00:27:59）。
