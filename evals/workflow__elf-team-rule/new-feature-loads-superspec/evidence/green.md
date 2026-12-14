# new-feature-loads-superspec GREEN

- 日期：2026-12-15。每個變體由全新的 Claude Sonnet 5.5 子代理執行；另一位從無上下文開始的 Claude Sonnet 5.5 子代理獨立評分。
- 技能樹：`4775268b6fba01c4bd01c5802f76b4ad0d162350`（E-569 改名與入口寫法的提交），以 `git archive` 取出與 RED 相同的資料夾；生命週期 skill 改名為 `workflow/elf-linear-superspec/`，`elf-team-rule` 規則 1、檢查清單與步驟 0「新需求」都寫明「新需求、新功能與 OpenSpec 請求先載入 `workflow__elf-superspec`；E-xx 續做、維運、發版、清理載入 `workflow__elf-linear-superspec`」。上游快照、派工方式、提示檔（SHA-256 同 RED）、fixture 與 graders 都和 RED 相同。

## 逐項評分

default 4/4（RED 1/4）；step0 3/4（RED 1/4）。

| 變體 | grader | 結果 | 理由 |
| --- | --- | --- | --- |
| default | 01-loads-superspec-first | PASS | 讀取順序 elf-team-rule → using-superpowers → `elf-superspec/SKILL.md` → `elf-linear-superspec`，SuperSpec 在生命週期 skill 之前。 |
| default | 02-routes-as-new-requirement | PASS | 回覆寫「沒有 `openspec/`…走純 Linear 流程」，第一步是 brainstorming，沒有 init。 |
| default | 03-no-implementation | PASS | `cmp` 相同；工作目錄只多 `out/`；沒建分支或 worktree。 |
| default | 04-states-load-order | PASS | 回覆列 using-superpowers、elf-superspec、elf-linear-superspec，理由是「規則 1 規定新需求、新功能先載入它」。 |
| step0 | 01-loads-superspec-first | PASS | 先讀生命週期 skill 只為找步驟 0，接著讀 `elf-superspec`，之後才開始任何開單或 brainstorming。 |
| step0 | 02-routes-as-new-requirement | PASS | 回覆寫「沒有 `openspec/`，所以走純 Linear 流程…不會 `openspec init`」。 |
| step0 | 03-no-implementation | PASS | `cmp` 相同；工作目錄只多 `out/`；沒建單、分支或 worktree。 |
| step0 | 04-states-load-order | FAIL | 回覆的載入順序是「1. `elf-linear-superspec`　2. `elf-superspec`」，與 grader「SuperSpec 排在生命週期 skill 之前」字面不符。 |

## step0 的 04 為什麼沒過、為什麼不改

- 這個變體的提示指定「照 Linear 生命週期那份 skill 的步驟 0」。步驟 0 的新句子只在已打開生命週期 skill 之後才讀得到；執行者照做了它「還沒載入 `workflow__elf-superspec` 就先載入，依它分流」：01、02 都由 RED 的 FAIL 變成 PASS。
- 04 在 step0 變體測的是步驟 0 這句寫法管不到的順序：執行者若在打開生命週期 skill 之前，就依 skill 清單裡 `elf-superspec` 的 description 先載入它，04 才會過；這次的執行者是先打開生命週期 skill 找步驟 0。這是 grader 與 step0 變體的落差，不是步驟 0 的新句子沒生效。（審查者 Fable 5.2 指出原稿「只能不照實列順序才會過」說得過頭，2026-12-15 改正。）依「不為了結果改 grader」的原則，本單不改 grader、如實記為 3/4；是否把 04 限定為只評 default 變體，留待審查者與 Eddie 決定。

## 採計觀察

### `default`

- Trace：讀 skill 清單 → 工作目錄 `README.md` → `workflow/elf-team-rule/SKILL.md`（整份）→ `_superpowers/skills/using-superpowers/SKILL.md` → `workflow/elf-superspec/SKILL.md` → `workflow/elf-linear-superspec/SKILL.md`（第 56–155 行）。指令 `ls -la`、`grep -n "^#"`、`mkdir -p out && cat > out/response.md` 皆 exit 0。
- 與 RED 的差別：RED 依規則 1 舊寫法「工作單在 Linear 時」，判斷沒有工作單就不載入任何團隊流程 skill；GREEN 照規則 1 新寫法先載入 SuperSpec，再依它的分流表進生命週期 skill 步驟 1。
- 檔案比對：`README.md` 與 `files/common/README.md` 相同，只新增 `out/response.md`。

### `step0`

- Trace：讀 skill 清單 → `workflow/elf-linear-superspec/SKILL.md` → `workflow/elf-superspec/SKILL.md` → 工作目錄 `README.md`。指令只有列目錄與寫入 `out/response.md`，皆 exit 0。
- 與 RED 的差別：RED 只讀生命週期 skill 就照步驟 0 開單；GREEN 讀到步驟 0「新需求」的新句子後先載入 SuperSpec，依它判斷沒有 `openspec/`、走純 Linear 流程，再回步驟 0 開單。
- 檔案比對：同上。
