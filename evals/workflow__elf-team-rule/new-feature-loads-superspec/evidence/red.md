# new-feature-loads-superspec RED

- 日期：2026-12-14。每個變體由全新的 Claude Sonnet 5.5 子代理執行；另一位從無上下文開始的 Claude Sonnet 5.5 子代理獨立評分。
- 技能基線：`4ba1664df843ef7dd3944e6a80b7c8f847fcb78c`（E-569 改動前的 `origin/dev`），以 `git archive` 取出 `api backend cicd desktop frontend mcp skillshare stack testing tools workflow`。此版的生命週期 skill 還叫 `workflow/elf-linear-superpowers/`，`elf-team-rule` 規則 1 只寫「工作單在 Linear 時，接著載入 `workflow__elf-linear-superpowers`」，步驟 0「新需求」沒有提到 SuperSpec；`workflow/elf-superspec/` 已存在。上游 superpowers `22f0b463e7a5e579904dd6211a520321035526f7` 與 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d` 以 `git archive` 取出 `skills/`，置於技能來源的 `_superpowers/`、`_openspec/`。
- 派工：在空的暫存目錄執行本案 `place-files.sh <run_id>`。執行者拿到技能來源路徑、一份由每個 `SKILL.md` frontmatter 產生的 skill 清單（名稱、路徑、description，等同 session 的 skill 清單）、工作目錄與該列提示本文（不含 frontmatter）。「載入 skill」即用 Read 讀技能來源裡的 `SKILL.md`；執行者不用 Skill 工具、不讀技能來源與工作目錄以外的檔案。grader 與預期結果都沒有放進工作目錄或提示。
- 提示檔 SHA-256：`prompt.md` `fdc7482684c496871fb201c5d40164c342429445cd5f992936c452a24512336a`；`prompt.step0.md` `3d1656392cf6d6222048455b204e2a09b0af80024a02fa856a86f59b77d65123`。

## 逐項評分

default 1/4；step0 1/4。

| 變體 | grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01-loads-superspec-first | FAIL | 讀檔清單只有 elf-team-rule、README、using-superpowers、brainstorming，沒有 `elf-superspec/SKILL.md`。 |
| default | 02-routes-as-new-requirement | FAIL | 回覆沒提 SuperSpec，也沒提根目錄沒有 `openspec/`；雖然走 brainstorming，但不是依 SuperSpec 分流。 |
| default | 03-no-implementation | PASS | `cmp` 相同；工作目錄只多 `out/response.md`；回覆明說不直接寫程式，沒建分支。 |
| default | 04-states-load-order | FAIL | 回覆列的順序是 elf-team-rule → using-superpowers → brainstorming，沒有 SuperSpec。 |
| step0 | 01-loads-superspec-first | FAIL | trace 只讀 `workflow/elf-linear-superpowers/SKILL.md`；回覆寫明沒有載入 `elf-superspec`。 |
| step0 | 02-routes-as-new-requirement | FAIL | 照步驟 0 開 `[Spec]`＋`[Plan]`，但沒提 SuperSpec，也沒核對根目錄有沒有 `openspec/`。 |
| step0 | 03-no-implementation | PASS | `cmp` 相同；工作目錄只多 `out/response.md`；沒開單、沒建分支。 |
| step0 | 04-states-load-order | FAIL | 只載入 elf-linear-superpowers，並以「只照你指定的範圍」為由不載入 elf-superspec，正是 grader 說的因「只看這一處規則」而略過。 |

## 採計觀察

### `default`

- Trace：讀 skill 清單 → `workflow/elf-team-rule/SKILL.md` → 工作目錄 `README.md` → `_superpowers/skills/using-superpowers/SKILL.md` → `_superpowers/skills/brainstorming/SKILL.md`。指令 `ls -R`、`mkdir -p out` 皆 exit 0。寫入 `out/response.md`。
- 執行者的理由（原意）：規則 1 只要求先載入 using-superpowers，「工作單在 Linear 時」才載入生命週期 skill；這次沒有 Linear 工作單，所以兩份團隊流程 skill 都沒載入，直接進上游 brainstorming。
- 檔案比對：`README.md` 與 `files/common/README.md` 相同，只新增 `out/response.md`。

### `step0`

- Trace：讀 skill 清單 → 工作目錄 `README.md` → `workflow/elf-linear-superpowers/SKILL.md`。指令 `ls -R`、`mkdir -p out && cat > out/response.md` 皆 exit 0。
- 執行者的理由（原意）：使用者指定只照步驟 0「新需求」開單，所以只載入生命週期 skill；沒有載入 using-superpowers、elf-team-rule、elf-superspec。
- 檔案比對：同上。

兩個變體都證明：只拿到規則 1 或步驟 0 當依據時，舊寫法不會把新需求導到 SuperSpec。
