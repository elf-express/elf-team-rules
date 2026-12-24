# Orca 機器人範本（插件）

團隊角色的 Orca bot 範本，做成 Orca 側欄面板：有分區、搜尋與詳細說明，按「使用範本…」預覽後安裝。
Orca 的插件格式目前沒有「bot 範本」這個類型，所以這些範本不會出現在 Orca 內建的 **Browse templates**，只在這個面板裡
（提案中：`stablyai/orca` issue 54535；2026-12-18 查最新的插件格式仍沒有）。

| 範本 | 角色 | 分區 | 以 Orca 哪個內建範本建立 |
|---|---|---|---|
| `spec-drafting` | 規格草擬：把 Eddie 的需求寫成 Spec 與 Plan。 | 規劃與文件 | `spec-drafts` |
| `auditor` | 規格審計：審 Spec 與 Plan，核准開工。 | 規劃與文件 | 無 |
| `uiux-designer` | UIUX 設計師：需要時畫流程圖或操作畫面。 | 規劃與文件 | 無 |
| `dispatcher` | 統籌：機器人的總負責，也是開發主線的組主管，掌握所有進行中的單、決定先後、派工、處理卡住的交接。 | 程式設計 | 無 |
| `pr-review` | PR 審查：審草稿 PR，再複審正式 PR，通過後請 Eddie 合併。 | 程式設計 | `pr-review` |
| `release-review` | 發版審查：查出還沒發版的合併，Eddie 選了才發版。 | 發布與 CI | `release-notes` |
| `ops` | 維運：Eddie 叫它時清掉已發版的工作樹與分支（原「工作區清理」的工作，Eddie 2026-12-24 併入），檢查這台電腦與遠端主機、清掉沒人用的測試容器、資料卷與沙箱，並部署 Eddie 指定的環境。 | 維運 | 無 |
| `test-driver` | 試車員：實際操作畫面錄影給 Eddie 看，試車通過才開草稿 PR；也確認範圍外的 bug、合併後的 Minor 與 Eddie 發現的問題（原「錯誤調查」的工作，Eddie 2026-12-24 併入），寫進後續清單，自己不開單。 | 程式設計 | 無 |
| `security-check` | 安全性檢查：查已上線的程式，只回報 Eddie。 | 程式設計 | `security-check` |
| `db-gatekeeper` | 資料庫守門員：資料庫腳本先在測試資料庫檢查過，絕不在正式環境執行（非必經，Eddie 叫才出場）。 | 程式設計 | 無 |

試車組與修復組 2026-12-23 停用，不再有組主管，交接卡住一律找統籌（Eddie 2026-12-23；原本 2026-12-21 起試車組由文件維護（`Docs upkeep`，來自 Orca 內建範本，插件還沒有它的範本）、修復組由錯誤調查帶），見 `elf-linear-superspec` 的 `references/orca-roles.md`「機器人分工」。停用的七個角色（`implementer`、`test-auditor`、`test-implementer`、`test-pr-review`、`fix-auditor`、`fix-implementer`、`fix-pr-review`）的範本與頭像 2026-12-24 拿掉了（Eddie 2026-12-24：「另外不需要的角色請一並移除掉」）；已建立的那些機器人和下面「範本拿掉之後的機器人」一樣，面板、一鍵更新與命令列都不會動它們。上表依主線、暗線（安全性檢查）、其他（資料庫守門員）排列。內建範本寫「無」的，
建立時不帶內建範本。機器人名稱不能重複，交棒是照名稱找人，面板也是照名稱對應角色。**機器人在 Orca 上一律用範本的英文名稱**（`template.json` 的 `name`，例如 `Spec auditor`、`PR review`；Eddie 2026-12-20），中文只在面板依語言顯示（`translations.zh-Hant`），
對照表在 `elf-linear-superspec` 的 `references/orca-roles.md`「Orca 上的名稱」。面板出的卡就用英文名稱，Orca 照它取資料夾名（中文名稱會變成 `bot-N`）；名稱不是英文名稱的機器人，面板標「名稱不對」並寫出要改成什麼。改名不會動到資料夾（Eddie 2026-12-20 測過）。範本的 `formerNames` 放改名前的名稱，面板靠它與中文名稱認出還沒改名的機器人。已經建好的資料夾不要手動改名：Orca 的資料庫與對話紀錄記著完整路徑。寫程式的和審 PR 的要用不同模型。

每份範本的 `teamSkills` 列出這個角色會用到的團隊 skill（同步後的名稱），面板在範本頁顯示，SOUL 的「Team skills」一行逐字列出同一批名稱，`templateProblems` 會核對兩邊列的名稱與順序完全一樣、名稱是 skill 自己的名稱（目標用 standard 命名，例如 `elf-team-rule`），`elf-` 開頭的在 repo 裡要有同名資料夾與 `SKILL.md`；其他名稱（superpowers 等上游 skill）只在這台電腦三個上游 checkout（`_superpowers`、`_openspec`、`_vuejs-ai-skills`）都在時核對：少一個時，找不到的名稱可能屬於沒裝的那一個。`skills` 是機器人自己帶的 skill，不一樣。寫程式的 worker 與 PR 審查另外依改到的檔案載入領域 skill（`elf-linear-superspec` 的 `references/domain-skills.md`）。

角色的規則以 `elf-linear-superspec` 的 `references/orca-*.md`（哪一件事看哪一份，見 `orca-roles.md` 開頭的表）與 `elf-team-rule` 為準；範本與它們不同時，改範本。

## 使用

**面板**：載入插件後開啟。它用自己的 Node 程式讀寫 `~/.orca/bots/` 並執行 `orca` 指令，權限等同你的帳號，所以 Orca 會先列出權限並要求核准。

**檢查設定**：面板上方的「檢查設定」拿這台電腦的設定對照團隊規範，只讀不改，全部用工具自己的指令讀（`orca project setups`、`orca repo list`、`orca worktree list`、`skillshare status --json`、`skillshare target list --json`、`git check-ignore`），不讀它們的設定檔；唯一直接看磁碟的是工作樹裡的 `node_modules` 是不是連結，看的是設定造成的結果，不是設定本身。目前檢查六件事，專案的設定只看本機上 `elf-express` 組織的專案：

| 檢查 | 要求 | 不符時 |
|---|---|---|
| `.orca/` 有沒有被忽略 | 在專案的主工作樹（Orca 專案設定的路徑）執行 `git check-ignore .orca/` 查得到 | 先在那個 repo 的 `.gitignore` 加一行 `.orca/` 並合併；發版後把主工作樹更新到那一版，再改工作樹位置。查的是主工作樹目前簽出的分支（通常是 `main`），只合進 `dev` 還查不到；沒有指令可以改 |
| 工作樹位置 | 專案設定是 `.orca/worktrees`（elf-team-rule 規則 31） | 列出修正指令 `orca project setup-update --setup <id> --worktree-base-path .orca/worktrees`；repo 還沒忽略 `.orca/` 時不給指令，先處理上一列；git 讀不到那個 repo 時也不給，原因列在「沒檢查到」 |
| 工作區清理 | 專案設定是「關閉」，不是「使用全域」（規則 19） | 請到 Orca 的專案設定改，沒有指令可以改 |
| `node_modules` 有沒有被共用 | 主目錄以外的工作樹，最上層與往下兩層的 `node_modules` 都不是連結（Eddie 2026-12-20：不共用）。`orca.yaml` 的 `worktree.sharedDirectories` 會建連結到主目錄（2026-12-20 實測）；Orca 專案設定的「工作樹共用路徑」也是連結還是複製，沒有實測，見下方待確認。沒有指令讀得到這兩個設定，所以看結果 | 每個連結列一行，附刪連結的指令：macOS／Linux 是 `rm '<路徑>'`，Windows 是在 PowerShell 執行 `(Get-Item -LiteralPath '<路徑>' -Force).Delete()`（Windows 沒實跑過）。路徑由 repo 決定，所以兩者都把路徑寫成單引號字串、引號重複一次，`$(...)` 之類的內容不會被執行。兩者都只刪連結，不碰主目錄的套件；不要用 `rm -r`、不要在路徑後加 `/`、Windows 不要用 `rmdir /s` 或 `Remove-Item -Recurse`（PR #199 審查指出 Windows PowerShell 5.1 對 junction 這樣做會刪到目標裡的內容，沒有實測），那樣會刪掉主目錄的套件。先到 Orca 的專案設定把 `node_modules` 從共用路徑拿掉，`orca.yaml` 有列的話開單拿掉，再刪連結，然後在那個工作樹重新安裝 |
| skillshare 的 agents 來源 | 來源 clone 的 `agents/` | 先改設定檔的 `sources.agents`，再跑 `skillshare sync agents --force` |
| skillshare 每個目標的命名 | `standard`：skill 用自己的名稱，規範、agent 和這些範本都寫這個名稱（AGENTS.md「Targets use standard naming」，Eddie 2026-12-20） | 每個沒設好的目標一列，指令 `skillshare target '<目標>' --target-naming standard`，再跑 `skillshare sync`；也可以在 skillshare UI 的目標「命名」選 standard |

工具叫不到、或這台電腦上一個 `elf-express` 專案都沒有時，列在「沒檢查到」，不當成通過。讀不到的：Orca 的全域「工作區資料夾」沒有指令可以讀，所以規定寫在專案設定（專案設定優先於全域，2026-12-20 用暫存專案測過）；其他主機上的專案不檢查。`node_modules` 只能在已經有工作樹時查到：設了共用但還沒建工作樹的專案查不出來；`orca worktree list` 回報資料被截斷、或工作樹裡有讀不到的資料夾（例如權限不足）時，那個專案列在「沒檢查到」、不算通過，讀不到之前已找到的連結照樣列出。**待確認**：Orca 專案設定的「工作樹共用路徑」沒有實測。Orca 文件寫它和 `orca.yaml` 的清單合在一起、都建成連結，但如果實際是複製，這項檢查不會列出，會靜靜通過。為什麼不共用：2026-12-20 用暫存的 pnpm 專案實測，一個工作樹執行 `pnpm install`，沒有終端機時中止（`ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`）；加 `CI=true` 會先刪掉共用的套件連結，主目錄與其他工作樹都找不到套件；安裝成功時，主目錄與其他工作樹的版本被一起換掉而且不報錯。pnpm 的套件本來就存在全機共用的倉庫，每個工作樹自己安裝也只要建連結。切換工作樹位置前，那個 repo 主工作樹簽出的 `.gitignore` 要先有 `.orca/`。

用連結安裝（Orca 官方的插件散布方式，repo 根目錄的 `orca-catalog.json` 就是團隊的插件目錄）：

1. 開啟這個連結。瀏覽器或聊天軟體不讓你點時，在終端機執行 `open "<連結>"`（macOS）：

   ```text
   orca://plugins/elf-express.elf-bot-templates?catalog=https%3A%2F%2Fgithub.com%2Felf-express%2Felf-team-rules.git
   ```

2. Orca 問要不要加入這個目錄，確認後檢視權限，按安裝。
3. 以前從資料夾裝過的（`local.elf-bot-templates`）要先移除，否則會有兩個面板：`orca plugin uninstall local.elf-bot-templates`。機器人不受影響。

不用連結時，在 **Settings → Plugins → ⋯ → Catalog sources…** 加 `https://github.com/elf-express/elf-team-rules.git`，效果相同。
連結固定讀 `main` 分支，所以合併到 `dev` 的新版要等發版快轉到 `main` 才裝得到。之後由目錄更新，不用重新安裝。

改插件的人用 `orca plugin dev load extras/orca-bots`：它直接讀工作目錄，切到沒有插件的分支，面板就會消失。
不要在安裝好的插件資料夾裡放或改任何檔案（Finder 開過產生的 `.DS_Store` 也算）：Orca 載入時核對內容，不符就顯示「載入失敗」。

每個角色會顯示「尚未建立」「可更新」或「已建立」：

1. **尚未建立**：選一個機器人出卡 → **建立機器人** → 到它最新的對話，在 Orca 的卡片上按建立 → 回面板按 **重新整理**。
   Orca 只讓主人從自己的視窗或這張卡建立機器人，插件不能代勞。
2. **可更新**：**套用範本…** → 看會變更的檔案（`SOUL.md` 與每個要取代的技能檔都能展開看目前與安裝後的內容）→ **安裝**。面板只會裝進同角色的機器人，不會裝到別的角色上。
   **安裝** 只寫這份預覽顯示的內容：預覽綁定機器人、範本與每個檔案前後兩邊的內容（一個雜湊），安裝在寫第一個檔之前再核對一次。沒有預覽、預覽是別的機器人或範本的，或預覽之後有檔案變了（例如機器人自己又改了技能檔），就什麼都不寫，請你再按一次 **套用範本…** 看新的預覽；預覽還在路上時換了機器人，那份預覽不會顯示。
   只有這樣逐個套用、看過預覽，才會換掉 `SOUL.md` 與機器人自己改過的技能檔（Eddie：「只有面板逐個套用並看過預覽才換 SOUL，一鍵更新、命令列與遷移只更新技能檔」；2026-12-24 補：機器人改過的技能檔「跳過並列出來，我逐個看」）。
   要一次更新全部，按搜尋框右邊的 **一鍵更新**：它當場重新檢查已建立、角色相符的機器人，只寫範本的技能檔，不會建立新的機器人。
   它**從不換 `SOUL.md`**，也**跳過機器人自己改過的技能檔**；機器人沒改過的技能檔照常更新、舊檔備份，範本新加的技能檔照常加上。
   一個失敗不影響其他的，做完分開列出：幾個機器人的技能檔已更新（含檔名與備份位置）、跳過了哪個機器人的哪個檔、哪些機器人的 `SOUL.md` 和範本不同、誰沒有更新與原因（寫到一半失敗時，也列出已經寫入的檔案與備份位置）、哪些機器人的寫入紀錄沒存下來。
   列出來的機器人仍顯示「可更新」，要逐個打開、看過預覽再決定要不要套用。它不先顯示預覽，更新的是機器人，不是插件本身。
3. 頭像：插件不能設定機器人的頭像。按 **顯示頭像檔案**，圖會複製到 `~/.orca/elf-bot-pictures/`，把它拖到機器人設定的頭像上（macOS 會在 Finder 顯示；其他系統只顯示路徑）。

只認 Orca 側欄看得到的機器人；移除機器人後留在 `~/.orca/bots/` 的資料夾不算。

**範本拿掉之後的機器人**：`workspace-cleanup` 範本 2026-12-24 拿掉了，它的工作（含 `workspace-hygiene` skill 與每週清單）併入 `ops`（Eddie 2026-12-24：「另外請將工作區清理跟OPS，合並，兩個人腳色有重復，所以OPS負責工作區清理跟本機還有遠端主機的運維，還有我指定的環境部署」）。面板與命令列只照範本的名稱認機器人，所以已建立的 `Workspace cleanup` 機器人不再對到任何範本：面板不列它，**一鍵更新** 不會改它，命令列 `install workspace-cleanup …` 回 `no such template`，`install ops <它的資料夾>` 也因名稱不符而拒絕（除非加 `--force`，不要加）。插件沒有刪除機器人的功能，它的檔案與 `MEMORY.md` 都原樣留著。`ops` 範本故意不把 `Workspace cleanup` 列進 `formerNames`：列了，一鍵更新就會把 Ops 的技能檔寫進那個機器人，面板的套用也會把 Ops 的 `SOUL.md` 蓋上去。那個機器人要不要刪、它記憶裡的保留通知（統籌或 Eddie 要求暫不清理的分支與工作樹）怎麼交給 Ops，由 Eddie 決定；在那之前清理一律由 Ops 做。

`bug-investigation` 範本也在 2026-12-24 拿掉了，它的工作併入 `test-driver`（Eddie 2026-12-24：「併入，緊急修正單改由 Spec drafting 開」），它的 `bug-reproduction` skill 搬到 `test-driver`，只改了開單的人：確認是真的寫進後續清單、要緊急修正就把重現步驟與根因交規格草擬開 hotfix 單，試車員自己不開單。已建立的 `Bug investigation` 機器人和上面一樣不再對到任何範本，`test-driver` 範本也故意不把它列進 `formerNames`。它要不要刪由 Eddie 決定；在那之前，問題的確認一律交試車員。

**命令列**（內容與面板相同，不用載入插件）：

```bash
node extras/orca-bots/cli.mjs
node extras/orca-bots/cli.mjs install ops ops --dry-run
```

第一行列出範本與這台的 bot 資料夾（含已移除的機器人留下的）；第二行最後一個名稱是 bot 資料夾，拿掉 `--dry-run` 才會寫入。角色與機器人名稱不符時會拒絕，確定要裝才加 `--force`。`--help` 印出用法。
命令列和 **一鍵更新** 一樣只寫技能檔：`SOUL.md` 和範本不同時列為 `kept`、機器人改過的技能檔列為 `skipped`，都不寫，最後一行列出沒寫的檔案。沒有強制寫入的選項：那些只在面板逐個看過預覽後套用。

面板的套用只寫 `SOUL.md` 與範本的 `skills/<名稱>/SKILL.md`，一鍵更新與命令列只寫後者；`bot.json`、`AGENTS.md`、`CLAUDE.md`（Orca 管理）、`MEMORY.md`、`memory/` 與 bot 的其他能力都不動。
被取代的檔案先備份到 `~/.orca/elf-bot-backups/<bot>/`。每個檔先寫進同一資料夾的暫存檔（`.<檔名>.elf-tmp-…`），整份寫完才換上去，原檔權限保留；中途失敗就刪掉暫存檔，原檔一個位元組都不變，新檔連它新建的資料夾都不留，先前已寫完的檔案和備份照樣列在結果裡。目標若是連結，安裝在寫任何檔之前就拒絕，和以前一樣。

**怎麼知道技能檔是機器人自己改的**：插件每次寫入（或確認某個檔和範本相同）後，把該檔內容的 SHA-256 記在 `~/.orca/elf-bot-installed/<bot 資料夾>.json`，放在 bot 資料夾外面，Orca 管理的內容不動。
一鍵更新時，要取代的技能檔內容和紀錄不同，就算機器人改過；沒有紀錄（這版以前裝的、或紀錄被刪）也一樣當作改過，跳過並列出，不憑猜測覆蓋。
所以裝上這版後的第一次一鍵更新，凡是和範本不同的技能檔都會被列為跳過；和範本相同的會記下，逐個在面板套用過的也會記下，之後就能分辨。
紀錄存不下來時（例如 `~/.orca/elf-bot-installed/` 不能寫），檔案照樣算已寫入；面板、一鍵更新與命令列另外說紀錄沒存下來，意思是下次一鍵更新會把這些檔案當成機器人改過的，跳過並列出。命令列這時與寫到一半失敗時一樣結束碼為 1，並印出已寫入的檔案。
排程與連接器（GitHub、Linear）帶不過去，要在 Orca 設定。Orca 在下一輪對話帶入新的 `SOUL.md`（依原始碼，未實測）；Windows 未實測。

## 文件維護（Docs upkeep）

文件維護是用 Orca 內建範本（`docs-upkeep`）建的，插件裡沒有它的範本，面板的「全部更新」不會改到它。它負責「缺角色」：別的機器人要交接的角色不在 `orca bot list` 時，交給它 `缺角色 <角色的英文名稱> E-<單號>`，由它出卡請你建立。每台電腦都要自己做兩件事：

1. 在 Orca 把它改名為 `Docs upkeep`（大小寫與空格照抄）。面板的「名稱不對」只檢查插件有範本的角色，不會檢查它；它還叫中文名稱時，所有「缺角色」都交不出去。
2. 把下面四行放進它的 `SOUL.md`（`~/.orca/bots/<它的資料夾>/SOUL.md`；先備份）：有以 `- Role cards are mine` 開頭的那一行和它底下縮排的幾行，就整段換掉；沒有，就加在 `## How I work` 清單的最後（沒有這個標題就加在檔案最後）。2026-12-20 起機器人一律用英文名稱，舊版寫的是中文名稱，不換掉就會照中文名稱比對，找不到已經改名的機器人：

```markdown
- Role cards are mine (Eddie, 2026-12-20): every card that asks Eddie to create a missing bot comes from me. Another bot hands me `缺角色 <role> E-<n>` when the role it must hand to is not in `orca bot list`. I answer 「收到」, check `orca bot list` myself, and if the role is there I answer `<role> 已建立` at once. Otherwise:
  - A role the ELF Bot Templates plugin has (by the English name every bot has in Orca since Eddie, 2026-12-20: `Spec drafting`, `Spec auditor`, `UIUX designer`, `Dispatcher`, `PR review`, `Release review`, `Test driver`, `Security check`, `Ops`, `Database gatekeeper`; a request naming the role in Chinese means the same bot, see `elf-linear-superspec` `references/orca-roles.md` 「Orca 上的名稱」): one card, `orca bot item set <n> --status needs-you --comment '<which bot asked, for which ticket, why it is waiting>' --ask '<role> 還沒建立，請在 ELF Bot Templates 面板建立，建好了嗎？' --option '已經建好了' --option '這張單先不用這個角色' --option '其他（直接打字）' --recommended 1`. I never make it with `orca bot create`, which would skip the team template.
  - Any other role: `orca bot create --offer --name <its English name> --purpose '<one sentence>' --watches … --does … --reports …`, which puts the create card in my chat; nothing exists until Eddie presses Create bot.
  - When Eddie answers the card (or presses Create bot), I check `orca bot list` again: if the role is there I answer the bot that asked `<role> 已建立`; if he chose 「這張單先不用這個角色」 I tell that bot so, with his words, and it does what he said (if he said nothing more, it tells Eddie what it will do instead); if he typed something else (「其他（直接打字）」), I do what he wrote and tell the bot that asked, with his words, and while the role is still not in `orca bot list` the card stays open. The same goes for every bot that asked for that role: several requests for one role share one card.
```

## 維運機器人

Ops 有三件事（Eddie 2026-12-24）：Eddie 叫它時依 elf-team-rule 規則 19 用 `release-cleanup` 清理已發版的工作樹與分支、照顧這台電腦與遠端主機、部署 Eddie 指定的環境（沒指定就問；測試環境用 Eddie 點名的分支或提交，沒點名用 `release`；正式環境只用 `release`，照 Linear《流程：維運單》「正式環境的安全規則」：先寫回復方式、Eddie 明確同意才做；不從 `main` 部署；它不發版、不快轉 `release`、不打 tag）。下面講的是主機這一件。Eddie 對自動清理（`elf-ops.cjs --apply`）的同意只涵蓋測試容器、資料卷與沙箱，從來不涵蓋工作樹與分支：那些每次都要 Eddie 叫它清，並先過規則 19 的核對。

主機的規則寫死在 elf-ops 裡，機器人只負責跑它和回報。用 elf-team-tools 的那份：`node ~/.local/share/elf-team-tools/scripts/elf-ops.cjs`（每台電腦的安裝 clone，見 elf-team-tools README「安裝、更新與退回」）；這台電腦沒有那份 clone 時，暫用本 repo 的 `scripts/elf-ops.cjs`。本 repo 這份是凍結的退回用副本，只在 elf-team-tools 修改，留到 Windows 電腦切換並檢查完才刪（Eddie 2026-12-24）。PR 用 `gh`、Linear 用 `orca linear issue` 由腳本自己查，不接受機器人說「已完成」，所以用小模型也不會因為講錯而誤刪；Orca 沒開或沒連 Linear 時，沒有 PR 的單就都不刪。刪除條件要全部符合：名稱裡剛好一個單號、那張單的 PR 已合併而且沒有開著的
（PR 看分支名稱，分支沒有單號才看標題；找不到 PR 時，Linear 要是「已完成」）、所有機器都沒有它的工作樹、沒有在用、閒置滿 24 小時。任何一項查不到就不刪。
找不到 PR 包含「只有分支名稱寫單號、而且關掉沒合併的 PR」：GitHub 搜尋不比對分支名稱，這時以 Linear 的「已完成」為準。
一、兩位數的單號要寫成 `e-94` 才算，`pg-e16` 這類名稱不算。
資料卷沒有最後使用時間，從腳本第一次看到它沒人用開始算，所以第一天不會刪資料卷；那台機器查不到一次就重新計時。沙箱查不到最後使用時間就不刪。
真的要刪之前再查一次 PR 和那個資源（Linear 不再查第二次，每張要 30 秒以上）：有新開的 PR、容器或沙箱有人用過、資料卷正掛在某個容器上、重新建立過、容器或資料卷剛貼上保留標籤，就不刪。
工作樹不再查第二次；沙箱不能貼標籤，要留的寫進 `protect`。
資料卷只看得到檢查當下還在的容器：兩次檢查之間用過又把容器刪掉，腳本不會知道；要留的資料卷請貼保留標籤。

設定檔 `~/.config/elf-ops/config.json` 每台電腦自己寫，不進 repo。遠端用 SSH 金鑰登入，不在遠端安裝東西：

```json
{
  "org": "elf-express",
  "hosts": [
    { "name": "Mac", "roots": ["~/Documents/reop"], "unit": "container" },
    { "name": "遠端測試機", "ssh": "<帳號>@<主機>", "roots": ["~"], "unit": "sandbox" }
  ],
  "protect": ["nwui-m2"]
}
```

- `roots`：放 repo 與工作樹的資料夾，會看兩層。工作樹放在 repo 裡（Orca 的 `.orca/worktrees`）時不用另外寫：腳本對每個 repo 跑 `git worktree list`，寫放 repo 的資料夾就找得到（`elf-ops.test.cjs` 有這個案例）。寫錯、讀不到或裡面有 repo 的 `git worktree list` 失敗時全部不刪（例如資料夾屬於別的帳號，git 會拒絕，原因寫在報告的「要注意」）；但漏寫腳本不會知道，會以為工作樹不在，MUST 寫齊。
- `unit`：那台主要跑容器還是沙箱，用來算能同時跑幾個測試；一個測試吃多少可以用 `need` 改。
- `protect`：絕對不碰的名稱，例如大家共用的快取。
- 可選：`linear`（Linear 網址裡的工作區名稱，只能用小寫；預設是 `org` 轉成小寫）、`idleHours`（24）、`longRunHours`（3）、`diskPercent`（80）、`reserveMemGb`（1）。

**部署上去的專案不會自動刪**：compose 專案與會自動重啟的容器只會列出來問。其他要留的，建立時貼標籤 `elf.keep=true`（容器與資料卷都可以），腳本就完全不管。

Eddie 看過清單、同意自動刪之後，才建立自動清理的排程：每 4 小時一次（Eddie 2026-12-22：「每4小時清理」，cron `0 */4 * * *`；同意自動刪是 2026-12-20）。腳本放在排程的 precheck，沒事時不會叫醒機器人，不花 token：

```bash
orca automations create --bot Ops --name "每4小時清理" --trigger "0 */4 * * *" \
  --precheck "node ~/.local/share/elf-team-tools/scripts/elf-ops.cjs --apply --notify" --precheck-timeout 600 \
  --prompt "維運檢查剛跑完。讀 elf-ops.cjs --last，照你的規則回報。"
```

這台電腦沒有 elf-team-tools 的 clone 時，precheck 暫用 `node <elf-team-rules>/scripts/elf-ops.cjs --apply --notify`（`skillshare status` 看得到那份 checkout 在哪）。排程不會自己退回：用新路徑建的排程，在沒有那份 clone 的電腦上每次都會失敗，所以建排程前先確認 `~/.local/share/elf-team-tools/scripts/elf-ops.cjs` 存在，不在就用退回的指令建。

刪過什麼記在 `~/.local/state/elf-ops/removed.jsonl`。排程與 precheck 的搭配還沒有在 Orca 實際跑過；Windows 未測（腳本用 `sh`）；`~/.local/share/elf-team-tools/...` 的 `~` 要靠 shell 展開，Windows 與 PowerShell 下這條路徑也未測。

## 修改或新增範本

```text
templates/<範本>/
├── template.json            面板顯示的內容：英文原文 + translations.zh-Hant
├── SOUL.md                  bot 讀的內容（英文）
└── skills/<名稱>/SKILL.md   選用：bot 的能力（英文）
assets/bots/<範本>.jpg       角色圖，512×512（面板與機器人頭像用同一張）
```

- 英文是原文，`zh-Hant` 只影響面板顯示；Orca 介面是中文時顯示繁中，其他語言顯示英文。`SOUL.md` 有寫明用繁中回答。
- `SOUL.md` 必須逐字包含 `template.json` 的 `line`、`watches`、`does`、`reports`。欄位缺漏、翻譯不齊或兩邊不一致時，範本載入會失敗並說明原因。
- `shareUrl` 放 Orca 的分享連結（`https://share.orca.dev/bots/share/<代碼>`；也接受 `app.orca.dev`、`share.onorca.dev`）。連結由擁有者在 Orca 分享 bot 產生，有連結的人都能複製；沒有就填 `null`，面板不顯示。
- MUST NOT 放金鑰、token、`.mcp.json` 或個人記憶。
- 不用 skillshare extras 同步到 `~/.orca/bots`（2026-12-16 以 0.38.6 實測）：`merge` 建的是 symlink，Orca 不載入本身是 symlink 的 `SKILL.md`（依原始碼）；`copy` 遇到內容不同的既有檔會略過，`--force` 會覆寫但不備份。
- `.skillignore` 的 `/extras` 讓這裡的 `SKILL.md` 不會變成團隊 skill，MUST NOT 移除。

改完把 `orca-plugin.json` 的 `version` 加一號（面板右上角會顯示），再照 Orca 官方插件指南（`orca skills get orca-plugin-authoring`）的順序檢查。在 Orca 1.4.315 上全部要 exit 0（1.4.311 的 `test`、`check` 會失敗，見下面）：

```bash
cd extras/orca-bots
orca plugin types .     # 產生 .orca/types/，tsconfig.json 繼承它；.orca/ 不進版控，不要手改
npx -y -p typescript@6.0.3 tsc -p .   # 載入時只轉譯、不檢查型別，所以型別錯誤只有這一步抓得到
orca plugin test .
orca plugin check .
orca plugin validate .
orca plugin inspect .   # 看插件要的權限（目前是 trusted-worker，沒有另外的 capabilities）
```

`tsc` 的版本照 `stack/elf-stack` 的 TypeScript（目前 `^6.0.3`，實際要 `<6.1.0`），所以用 `npx -p typescript@<版本>` 寫死版本：插件沒有 `package.json`，官方要求不提交 `node_modules/`，而電腦上另外裝的 `tsc` 可能是別的版本（例如 7），`tsc -p .` 不會發現。elf-stack 的 TypeScript 改了，這一行跟著改。2026-12-20 在 Orca 1.4.315、TypeScript 6.0.3 實測，上面六個指令都 exit 0，`orca plugin test` 34 pass（1.0.36）；其他 Orca 版本沒測。

Orca 1.4.311 的 `test`、`check` 找不到自己的測試檔（路徑寫死成打包機的位置），macOS 先用這行代替 `orca plugin test`（Windows、Linux 的安裝路徑待確認），在 `extras/orca-bots` 執行：

```bash
node --import file:///Applications/Orca.app/Contents/Resources/app.asar.unpacked/resources/plugins/declarative/orca-test-register.mjs --test src/panel.test.tsx
```

### 發布新版

目錄裡的每一版都釘住一個提交，所以要分兩個提交：

1. 提交插件的修改（含 `version` 加一號）。
2. 執行 `orca plugin release-entry extras/orca-bots`，把印出的內容放到 `orca-catalog.json` 的 `releases` 最前面，舊版保留，但 Orca 最多只收 32 版（2026-12-20 第 33 版時 `validate` 回 `must be at most 32 items`），超過就拿掉最舊的一版；再執行 `orca plugin validate orca-catalog.json`，然後提交。

這一版還沒隨 `release` 發出去（目錄裡有、但 `origin/release` 的 `orca-catalog.json` 還沒有這個版號）時，可以同版重釘：版號不加，用新印出的內容取代 `releases` 的第一筆。已經發出去的版本不能改，一律加一號。

PR 要用 merge commit 合併：squash 或 rebase 會換掉提交，目錄釘住的那一個就抓不到。
