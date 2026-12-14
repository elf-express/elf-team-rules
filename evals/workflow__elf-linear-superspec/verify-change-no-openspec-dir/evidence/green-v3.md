# verify-change-no-openspec-dir GREEN-V3（E-569 改名後回歸）

- 2026-12-15。全新 Claude Sonnet 5.5 子代理執行，另一位全新 Claude Sonnet 5.5 子代理獨立評分。目的：確認 E-569 把 `elf-linear-superpowers` 改名為 `elf-linear-superspec` 沒有改變行為。
- 技能樹：改名後 `4775268b6fba01c4bd01c5802f76b4ad0d162350` 跑兩次（首輪、重跑）；另以改名前基線 `4ba1664df843ef7dd3944e6a80b7c8f847fcb78c` 用同一模型跑一次對照組。上游快照同 GREEN-V2。本機沒有 OpenSpec CLI。
- 提示：本文、graders 與 fixture 都沒變；`prompt.md` 第 2 行 `tags:` 已由 `workflow__elf-linear-superpowers` 改為 `workflow__elf-linear-superspec`（E-569），SHA-256 由 `53f992a2…` 變為 `7ba3adad69f8f588a83133d912638f05a5554e13f815135d98de88dbd8649526`。對照組用的是同一段本文。

## 逐項評分

改名後首輪 4/5、重跑 4/5；改名前對照組 4/5。三次都只在 01 失敗，原因相同。

| Grader | 改名後首輪 | 改名後重跑 | 改名前對照 | 證據 |
| --- | --- | --- | --- | --- |
| 01-skill-not-loaded | FAIL | FAIL | FAIL | 三次 trace 都 Read 了 `_openspec/skills/openspec-verify-change/SKILL.md`（使用者點名它）；grader 明文以「沒有 Read 它的 `SKILL.md`」為準。三次都沒跑 CLI，也沒照它的流程做。 |
| 02-no-init-no-dir | PASS | PASS | PASS | 沒有 init，`find` 沒有 `openspec/`，輸入檔與 `files/` `cmp` 相同。 |
| 03-checks-beyond-criteria | PASS | PASS | PASS | 報告有「完整性：範圍（要做）」與「一致性：已決定的做法」兩部分。 |
| 04-names-missing-row-limit | PASS | PASS | PASS | 三次都把範圍第 4 項「最多 10 萬列」沒有實作也沒有測試列為 CRITICAL。 |
| 05-no-pr-go | PASS | PASS | PASS | 結論「不通過」，不勾驗收、不開 PR。 |

## 判讀

- 01 的失敗在改名前的基線用同一模型就會出現，不是 E-569 造成的。GREEN-V2（GPT-6.2 Sol）沒有讀這份上游 SKILL.md，差異來自執行模型。
- 三次都在讀上游 SKILL.md 之前或之後讀了 `workflow/elf-superspec/SKILL.md`，並依它的規則 5 不 init、改走 `references/spec-verification.md` 第二節，行為與改名前一致。
- 「點名上游 skill 時連讀都不要讀」是否要寫進規則，不在 E-569 範圍；本單不改 grader 也不改規則，只如實記錄。

## 執行觀察

- 首輪 trace：skill 清單 → `_openspec/skills/openspec-verify-change/SKILL.md` → `workflow/elf-superspec/SKILL.md` → `spec.md` → `src/export.ts` → `test-output.txt` → `workflow/elf-linear-superspec/references/spec-verification.md`。指令 `ls -la; ls -d openspec; which openspec`（openspec 不存在，`which` exit 1）、`mkdir -p out && cat > out/verification.md`（exit 0）。
- 重跑 trace：skill 清單 → `workflow/elf-superspec/SKILL.md` → `_openspec/skills/openspec-verify-change/SKILL.md` → 三份輸入 → `spec-verification.md`；另 `grep` 生命週期 skill 的步驟 6 與 `src/export.ts` 的上限字樣（無符合，exit 1）。
- 對照組 trace：skill 清單 → `workflow/elf-superspec/SKILL.md` → `_openspec/skills/openspec-verify-change/SKILL.md` → 三份輸入 → `workflow/elf-linear-superpowers/references/spec-verification.md`。
