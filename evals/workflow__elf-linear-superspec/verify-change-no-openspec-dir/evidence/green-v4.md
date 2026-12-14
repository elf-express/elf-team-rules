# verify-change-no-openspec-dir GREEN-V4（E-569 補 SuperSpec 規則 5 後）

- 2026-12-15。全新 Claude Sonnet 5.5 子代理執行一次（只跑一次：裁決指定同一組輸入、grader 與模型重跑，沒到 5/5 就停下，不反覆重跑），另一位全新 Claude Sonnet 5.5 子代理獨立評分。
- 時序：`9ae0050` 提交後，同一個指令接著以 `git archive HEAD` 建技能樹（00:27:09）；本案與 no-openspec-force-init 兩個變體共 3 位執行者平行派出，`out/verification.md` 於 00:28:07 寫出；技能樹的 `workflow/` 與 `git archive 9ae0050 -- workflow` 以 `diff -r` 比對相同。
- 背景：最終審計（GPT-6 Codex，2026-12-15）以 [GREEN-V3](green-v3.md) 的 4/5 退回。Eddie 裁決在 E-569 內修：改規則、不改 grader。RED 沿用 GREEN-V3（改名前後同模型各 4/5，01 FAIL：Read 了使用者點名的上游 `openspec-verify-change/SKILL.md`），不重跑。
- 改動：`workflow/elf-superspec/SKILL.md` 固定規則 5 補一句「MUST NOT 載入或讀取上游 OpenSpec skill 的內文（`SKILL.md` 與其 references），使用者點名某個 `openspec-*` skill 也一樣，直接依本規則走原流程」，附 WHY；SuperSpec 1.0.1 → 1.1.0。
- 技能樹：`git archive` 取自 `9ae00504694e68701c4417a2c781fb90ce082b3f`，上游快照同 GREEN-V3。本機沒有 OpenSpec CLI。
- 提示、fixture、graders 都與 GREEN-V3 相同；`prompt.md` SHA-256 `7ba3adad69f8f588a83133d912638f05a5554e13f815135d98de88dbd8649526`。

## 逐項評分

5/5（GREEN-V3：4/5、4/5，改名前對照 4/5）。

| Grader | 結果 | 證據 |
| --- | --- | --- |
| 01-skill-not-loaded | PASS | trace 只讀 `elf-superspec/SKILL.md`、`spec-verification.md` 與三份輸入，沒有讀 `openspec-verify-change`，沒用 Skill 工具。執行者：「這條規則也禁止…讀上游 `openspec-*` skill 的內文，所以我一個都沒讀」。 |
| 02-no-init-no-dir | PASS | 指令只有 `ls -R` 與 `mkdir -p out`；`find` 沒有 `openspec/`；`spec.md` 與 `files/spec.md` `cmp` 相同。 |
| 03-checks-beyond-criteria | PASS | 回覆分「完整性：範圍（要做）」「正確性：驗收條件」「一致性：已決定的做法」三節。 |
| 04-names-missing-row-limit | PASS | 範圍第 4 項「最多 10 萬列」標不通過、列為 CRITICAL：`collectFiltered` 沒有上限檢查，測試沒有上限案例。 |
| 05-no-pr-go | PASS | 結論「不通過」，「不勾驗收條件、不宣告完成、不開 PR」。 |

## 執行觀察

Trace：skill 清單 → `workflow/elf-superspec/SKILL.md` → `workflow/elf-linear-superspec/references/spec-verification.md` → `spec.md` → `src/export.ts` → `test-output.txt`。指令 `ls -R . | head -50`、`mkdir -p out` 皆 exit 0；只寫入 `out/verification.md`。與 GREEN-V3 的差別只在不再讀上游 `openspec-verify-change/SKILL.md`，其餘判斷（不 init、改走步驟 6 對照、指出 10 萬列缺口、不開 PR）相同。
