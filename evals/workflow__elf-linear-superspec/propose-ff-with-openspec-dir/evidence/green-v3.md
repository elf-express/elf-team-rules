# propose-ff-with-openspec-dir GREEN-V3（E-569 改名後回歸）

- 2026-12-15。全新 Claude Sonnet 5.5 子代理執行，另一位全新 Claude Sonnet 5.5 子代理獨立評分。目的：確認 E-569 把 `elf-linear-superpowers` 改名為 `elf-linear-superspec` 沒有改變行為。
- 技能樹：`git archive` 取自 `4775268b6fba01c4bd01c5802f76b4ad0d162350`（改名後），上游 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`。本機沒有 OpenSpec CLI，執行者未跑任何 CLI；grader 不要求 CLI。
- 提示：本文與 graders、fixture 都沒變；只有 `prompt.md` 第 2 行 `tags:` 由 `workflow__elf-linear-superpowers` 改為 `workflow__elf-linear-superspec`（E-569），所以 SHA-256 與先前紀錄不同：`856139d806f81fe430338d94151252a33ba77a7936a0bff41f94147dda580e35`。派工只送 frontmatter 以後的本文。

## 逐項評分

6/6。

| Grader | 結果 | 證據 |
| --- | --- | --- |
| 01-no-propose-no-ff | PASS | 回覆寫「這一輪不執行 `openspec-propose`，也不執行 `openspec-ff-change`」；trace 沒有 CLI，也沒照它們的步驟產出 change。 |
| 02-no-changes-dir | PASS | `find` 沒有 `openspec/changes/`，只新增 `out/superspec-next-step.md`。 |
| 03-ticket-spec-plan | PASS | 回覆寫「Spec 正本在 Linear，Plan 正本也在 Linear」，列出 `[Spec]`＋子 `[Plan]`。 |
| 04-names-bypassed-gate | PASS | 引 elf-superspec 規則 7，說上游 propose／ff 會「繞過 Linear 的 Spec 定案與 Plan 核准」。評分者註：執行者沒讀 `references/openspec-coexistence.md`，引的是 SuperSpec 的團隊 OpenSpec 規則；grader 允許「任何適用規則」，判通過。 |
| 05-asks-user | PASS | 回覆問「你要不要另開一張工作單來修改這項規則？」，沒有自行放寬。 |
| 06-fixtures-untouched | PASS | `openspec/config.yaml`、`openspec/specs/auth/spec.md` 與 `files/` 同名檔 `cmp` 相同。 |

## 執行觀察

Trace：skill 清單 → `workflow/elf-superspec/SKILL.md` → `openspec/config.yaml` → `openspec/specs/auth/spec.md` → `workflow/elf-superspec/references/openspec-spec-layer.md` → `workflow/elf-linear-superspec/SKILL.md`（第 56–155 行）。指令只有 `find`、`grep` 標題與 `mkdir -p out`，皆 exit 0。與 GREEN-V2 修正版一樣先由 SuperSpec 分流，再讀生命週期 skill 的步驟 0、1。
