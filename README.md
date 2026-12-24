# elf-team-rules — Elf Express 團隊規範

> 這個 repo 原名 `skillshare-source`，2026-12-16 改名為 `elf-team-rules`。舊網址會自動轉到新網址，既有的 clone 不必重設 remote。

Elf Express **團隊共用**的 AI 開發規範（skills）與 AI 助手（agents），用
[**skillshare**](https://github.com/runkids/skillshare) 同步到每個人電腦上的 AI 工具。

> **這裡只放團隊規範，不放個人設定。**
> 改規範 = 改這個 repo 開 PR；在 `release` 上發佈一個版本（`v*` tag）後，裝了自動更新的電腦 30 分鐘內就拿到同一份（見「自動更新」）。
> 目的：不管誰用哪個 AI 工具，寫出來的程式都照同一套規則，不會再「各寫各的、越寫越簡單」。

---

## 團隊開發流程

新需求、新功能及 OpenSpec 請求從 [SuperSpec](workflow/elf-superspec/SKILL.md) 開始。Spec／Plan 以 Linear 為正本，目標 repo 根目錄已有 `openspec/` 時才走 OpenSpec 規格層。
既有 Linear 工作單續做、維運、發版與清理沿用 [elf-linear-superspec](workflow/elf-linear-superspec/SKILL.md)。

## 新同事：第一次安裝

第 2-2 步的 OpenSpec CLI 版號依 [elf-stack 版本表](stack/elf-stack/SKILL.md#31-runtime--sdk--基礎設施) 固定。

```bash
# 1. 安裝 skillshare CLI
# Windows（PowerShell）
irm https://raw.githubusercontent.com/runkids/skillshare/main/install.ps1 | iex
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/runkids/skillshare/main/install.sh | sh

# 2. 把本 repo 設為來源（會 clone 到本機），再切到穩定版 release
skillshare init -g --remote https://github.com/elf-express/elf-team-rules.git --no-copy   # 從空的來源開始，不把這台電腦原有的 skill 複製進團隊來源
cd ~/.config/skillshare/skills     # source 目錄；實際路徑看 `skillshare status` 的 Source 一行
git switch release
skillshare pull                    # 只會拿到 release 上的內容；之後的更新交給第 9 步的自動更新

# 2-1. 安裝 superpowers（開發流程 skill；本 repo 以 .gitignore 排除，每台電腦要自己裝）
#      一定要加 --name _superpowers：不加會裝成 _obra-superpowers，skill 名稱和規範不符，還會改到團隊的 .gitignore／.metadata.json
skillshare install https://github.com/obra/superpowers.git --track --branch main --name _superpowers

# 2-2. 安裝 OpenSpec（規格 skill；一樣由 .gitignore 排除，每台電腦要自己裝）
#      已提交的 audit_accepted._openspec 會讓已審查的 finding 顯示 accepted earlier
#      不在已接受清單的 CRITICAL（上游新增，或既有 finding 內容變動使 hash 不同）才會被擋，屆時先讀 finding、確認是誤報才加 --force
skillshare install https://github.com/Fission-AI/OpenSpec.git --track --branch main --name _openspec
npm install -g @fission-ai/openspec@2.4.1
git restore .metadata.json   # 上游 finding 有變動時，上面的安裝會改到這個檔；不還原，skillshare pull 會拒絕。不要照提示跑 skillshare push

# 2-3. 安裝 Vue 官方 skill（一樣由 .gitignore 排除，每台電腦要自己裝）
#      --name 要照寫，skill 名稱才會和團隊規範一致
skillshare install https://github.com/vuejs-ai/skills.git --track --branch main --name _vuejs-ai-skills
git restore .metadata.json   # 理由同上

# 3. 加入你有在用的 AI 工具（例：grok、trae）；Orca 機器人用的 agent 也算
#    Codex、Qwen Code、DeepSeek 會讀通用的 ~/.agents/skills，不用加；已經加了就關掉它自己的 skills，
#    否則同一個 skill 會出現兩次：skillshare target <名稱> --skills=false
#    其他工具不確定時，先照下方「同步到哪些工具」檢查，確定讀不到才加
skillshare init --discover --select "grok,trae"

# 4. 每個目標都改用 standard 命名（skill 用自己的名稱，例如 elf-vue；規範、agent、機器人都寫這個名稱）
#    先列出目標，再對每一個目標各執行一次（skills off 的目標也一樣設，之後打開才不會變回舊名稱）
#    也可以在 skillshare UI 的「目標」→ 各目標 →「命名」選 standard
skillshare target list
skillshare target <目標名稱> --target-naming standard
#    同步 skills 到所有 AI 工具
skillshare sync

# 5. 安裝團隊 agents：用 skillshare 同步，來源指到 clone 下來的 repo 的 agents/
#    打開 skillshare 的設定檔 ~/.config/skillshare/config.yaml（Windows 的位置還沒確認，找不到先問 Eddie），把 sources 底下的 agents 改成：
#      sources:
#        agents: <clone 下來的 repo 路徑>/agents
#    Windows：再執行 skillshare target claude --agent-mode copy（理由見下方說明），
#    並先跑 skillshare sync agents --dry-run，確認輸出沒有要刪除（pruned）不是團隊的 agent，有就停下問 Eddie
skillshare sync agents
#    確認：skillshare status 的 Source 區 agents 那一行是 <clone 路徑>/agents
#    之前用 scripts/sync-agents.sh 裝過的電腦，第一次改成：skillshare sync agents --force
#    （~/.claude/agents 裡舊的複製檔會先備份再換成連結；不是團隊的 agent 檔不會動）

# 6. 安裝 git-guard（推錯 release／main／dev 時當場擋下；Windows 在 Git Bash 執行）
#    git-guard 由 elf-team-tools 維護，從它的安裝用 clone ~/.local/share/elf-team-tools 執行
#    （安裝與更新見 elf-team-tools README「安裝、更新與退回」）；這台電腦還沒有那份 clone，或它的版本低於 v0.4.0（git -C ~/.local/share/elf-team-tools tag --points-at HEAD 要剛好印出一行只有數字的 vX.Y.Z，其他都算低於）時，暫用本 repo 的 scripts/git-guard/install.sh
sh ~/.local/share/elf-team-tools/scripts/git-guard/install.sh
#    用 husky 的 repo（例如 Orca）另外執行：sh ~/.local/share/elf-team-tools/scripts/git-guard/install.sh --repo <repo 路徑>
#    之後 elf-team-tools 的安裝用 clone 更新了 git-guard，重新執行一次 install.sh

# 7. 安裝團隊 hook：擋掉 AI 從根目錄或整顆磁碟遞迴搜尋的命令（說明見 docs/search-guard.md）
#    YAML 由 elf-team-tools 維護；沒有那份 clone 或版本低於 v0.4.0 時，暫用本 repo 的 scripts/elf-search-guard.hooks.yaml
skillshare hooks add elf-search-guard --file ~/.local/share/elf-team-tools/scripts/elf-search-guard.hooks.yaml --sync -g

# 7-1. 安裝團隊 hook：計畫未核准前擋住實作檔寫入（Guard；安裝與 permissions.deny 設定見 docs/superpowers/guard.md 的「permissions.deny 片段」與「安裝與回滾」兩節）
#      執行前確認沒有其他 session 正在用 skillshare，並在相關的單留言（團隊規則 34）
#      只有照 guard.md 需要處理 permissions.deny 或 hook conflict 時，才依 guard.md 由 Eddie 執行或同意
skillshare hooks add elf-guard --file scripts/elf-guard.hooks.yaml --sync -g

# 7-2. 安裝全域規範摘要：同步成 Claude／Codex／Gemini 的全域規範（在 clone 下來的 repo 根目錄執行）
#      這一步會改全域 skillshare 設定：執行前確認沒有其他 session 正在用 skillshare（團隊規則 34）
#      extras 來源一定要用絕對路徑：skillshare 預設找的是 skills 來源上一層的 extras/，不是 repo 裡的
#      Windows Git Bash 的 $PWD 被 skillshare 拒絕時，改用 pwd -W 的值
#      已經設過 extras 來源的電腦（skillshare extras source 不帶參數會顯示現值，不是 default）不要執行這一步，先問 Eddie
#      已有 ~/.claude/CLAUDE.md、~/.codex/AGENTS.md 或 ~/.gemini/GEMINI.md 的電腦：同步時會先備份原檔，再改成團隊摘要；要保留個人規則，先問 Eddie
skillshare extras source "$PWD/extras"
skillshare extras init agents-md --file AGENTS.md --target ~/.claude --as CLAUDE.md -g
skillshare extras agents-md --add-target ~/.codex -g
skillshare extras agents-md --add-target ~/.gemini --as GEMINI.md -g
skillshare sync extras

# 8.（選用，Windows）安裝 Everything 與命令列 es，AI 找檔案用（見 tools/elf-file-search）
winget install voidtools.Everything voidtools.Everything.Cli

# 8-1. 安裝 CodeGraph，AI 讀程式碼用（見 tools/elf-codegraph；版本以 stack/elf-stack 為準）
#      elf-team-rules、nginxWebUI、ELF.Modules 的 Orca worktree setup 在沒裝時會自動用下面的 npm 指令安裝；
#      MCP 登記（下面的 claude mcp add、codex mcp add）不會自動做，第一次仍要手動執行。只做其他專案的人可以跳過這一步
#      不要執行 `codegraph install`：它會把一段規則寫進 ~/.codex/AGENTS.md 等全域檔，而那些檔連到本 repo 的
#      extras/agents-md/AGENTS.md，等於改到 release clone，之後 skillshare pull 會拒絕。改用下面兩行只登記 MCP
npm install -g @colbymchenry/codegraph@1.6.7
claude mcp add --scope user codegraph -- codegraph serve --mcp
codex mcp add codegraph -- codegraph serve --mcp      # 有用 Codex 才需要
#      每個要用的產品專案，在主工作樹的根目錄建一次索引
codegraph init -y --local-only

# 9. 開啟自動更新（在 clone 下來的 repo 目錄執行）：註冊系統排程，每 30 分鐘檢查有沒有新發佈的版本
node scripts/elf-auto-update.cjs --install
#    repo 是私有時，另外存一個唯讀 token（輸入不顯示；token 向 Eddie 索取，見「自動更新」）
node scripts/elf-auto-update.cjs --set-token
```

> agents 用 skillshare 官方的 `skillshare sync agents`，不另外寫腳本（2026-12-20 起，`scripts/sync-agents.sh` 已刪除）。
> 預設模式（merge）每個 agent 一個連結，改檔立即生效；`agents/README.md` 不會被當成 agent。
> 2026-12-20 在 macOS 以 skillshare 0.38.7、Claude Code 2.1.352 實測：連結形式的 agent 檔讀得到；
> merge 與 copy 兩種模式都不會刪掉目標資料夾裡不是 skillshare 管的 agent 檔。
> Windows 還沒有用新版重測（2026-09-27 的舊結果是連結形式讀不到），所以 Windows 先用 copy 模式；
> copy 模式改檔後要再跑一次 `skillshare sync agents`（自動更新會代跑）。
> 待確認（Windows）：copy 模式遇到 plugin 裝的 agent 會不會刪，這次只在 macOS 用一個普通檔案測過；設定檔在 Windows 的位置也還沒確認。
> 沒把 `sources.agents` 改過來的電腦，自動更新每次檢查都會提醒「另需手動」。
> `skillshare sync` 不帶參數時只同步 skills，agents 要用 `skillshare sync agents` 或 `skillshare sync --all`。

確認：`skillshare status` 每個啟用的目標都顯示 `✓ N linked`（N 為數字），底部顯示 `all use merge`（skillshare 0.38 的輸出）；若還沒同步過，先跑 `skillshare sync`。新開 Claude Code 輸入 `/agents` 應看到 `elf-*` 開頭的 agent。

---

## 自動更新

第 9 步裝好後，這台電腦每 30 分鐘（macOS 登入時也會跑一次）檢查有沒有新發佈的版本，有就自動更新，
不必再手動 `skillshare pull`。「版本」是 `release` 分支上的 `v*` tag（例 `v1.4.0`）：更新目標是版號最大的那一個，
`release` 上還沒打 tag 的提交不會被拿下來。repo 裡還沒有任何 `v*` tag 時，才跟 `release` 的最新提交。排程是系統層級的（macOS launchd、Windows 工作排程器、Linux crontab），
不管用哪個 AI 工具都會跑。

| 指令（在來源 clone 裡執行） | 做什麼 |
|---|---|
| `node scripts/elf-auto-update.cjs --status` | 看排程有沒有註冊、上次更新的時間與結果 |
| `node scripts/elf-auto-update.cjs` | 立刻檢查一次 |
| `node scripts/elf-auto-update.cjs --uninstall` | 關掉自動更新 |
| `node scripts/elf-auto-update.cjs --set-token` | 存唯讀 token（私有 repo 用）；`--clear-token` 刪除 |

排程執行的是 `--install` 時寫到 clone 外面的啟動器（`~/.config/elf-skillshare-auto-update/launcher.cjs`），不是 clone 裡的腳本。
啟動器確認 clone 簽出的是 `release`、沒有本機提交、腳本沒有被改動，才執行 clone 裡的更新腳本；
所以把別人的分支簽出來看時，排程不會執行那條分支上的程式。

每次檢查做的事：

- 來源 clone 簽出的不是 `release` 就什麼都不做（開發用的 clone 不會被動到）。
- 只快轉（`git merge --ff-only`），不 reset、不 force、不 push。本機有改動或提交而無法快轉時，保留現場、
  記錄失敗，macOS 會跳一次通知；到來源目錄執行 `git status` 檢查。唯一例外是只有 `.metadata.json` 被改
  （第 2-2 步的已知情況），會先照第 2-2 步還原再快轉。
- 有更新就依序跑 skillshare 的三個官方同步指令：`skillshare sync`、`skillshare sync agents`、`skillshare sync extras`，
  不由腳本判斷哪個需要。某一個失敗時其他照跑，結果記為失敗並寫出原因。沒有設定 agents 或 extras 的電腦，
  後兩個指令也是成功結束（2026-12-20，skillshare 0.38.7 實測）。
  不用 `skillshare pull`：它跟 `release` 的最新提交而不看 `v*` tag，本機有提交時會自動產生合併提交，
  也只同步 skills（同日用暫存 repo 實測）。不用 `skillshare sync --all`：它還會同步 MCP 與 hooks，可能改到各人自己的設定。
  `skillshare sync` 只要目標裡已有內容，每次都先備份一份，沒有變動也一樣（同日實測），所以每出一個新版本，每台電腦會多一份備份。
  備份由 skillshare 每次 sync 後自動清理（最多 10 份、30 天、500 MB，最新一份一定保留，見 `skillshare/references/backup.md`），不會一直變多；
  代價是能往回找的備份換得比較快。要留更多份，改全域設定的 `backup.max_count`。
- `.metadata.json` 登記了、這台電腦卻還沒裝的追蹤倉庫（例如新版本新增的 `_vuejs-ai-skills`），列為「另需手動」：
  `--status` 會列出，macOS 會在清單出現或改變時通知一次（fetch 失敗恢復後也會再通知一次）。照第 2-1～2-3 步裡對應那一小步的全部指令安裝，
  再跑 `skillshare sync`（新的 skill 資料夾要 sync 才會進到 AI 工具；自動更新只在下一個新版本快轉後才跑 sync，不會在你手動安裝後立刻替你跑），下次檢查就不再列出。

私有 repo 的 token：排程在背景執行，沒有人可以回答帳密提示，所以抓取時一律不提示。電腦上的 git 已經存有
讀得到這個 repo 的憑證（macOS 鑰匙圈、Windows 認證管理員）就不需要 token；沒有的話用 `--set-token` 存一個
fine-grained personal access token，只選這個 repo、權限只給 **Contents: Read-only**。token 存在
`~/.config/elf-skillshare-auto-update/token`（權限 600），抓取時用環境變數帶給 git，不寫進 remote 網址、
`.git/config` 或指令列。不要把 token 放進 repo、截圖或聊天訊息。

不會自動更新、仍要手動的：

- `_superpowers`、`_openspec`、`_vuejs-ai-skills`（`skillshare update …`，更新前要先讀上游的變更說明）與 skillshare CLI。
- git-guard 與團隊 hook：`release` 上這兩者有變動時，`--status` 會列出要重跑哪一步（第 6、7 步）。
- 新增的追蹤倉庫：自動更新只提醒、不安裝（見上面「每次檢查做的事」）。

狀態與 log 在 `~/.cache/elf-skillshare-auto-update/`。更新會在其他 AI session 工作到一半時換掉 skill 內容，
這是自動更新的代價。還沒有實機驗證的部分：三個平台的排程註冊（`--install`）、用 token 抓取私有 repo。
更新流程本身（含版本 tag 的選擇）已用測試涵蓋。

## 目錄結構

```text
elf-team-rules/
├── stack/
│   └── elf-stack/                 ★ 版本唯一真實來源（Node 24.24.0、pnpm 12、.NET 10、PG 18、SqlSugar 5.x…）
├── frontend/
│   ├── elf-vue/                   ★ Vue 3 + TS 目錄、SFC、Pinia、測試
│   ├── elf-ui-pattern/            ★ 元件、三態、無障礙、design token、ant-design-vue 選用
│   ├── elf-i18n/                  ★ vue-i18n、zh-TW / en、中文輸入法（IME）
│   ├── design/
│   │   ├── elf-ui-design/         ★ UI 設計流程：原型 → 交接包 → token → 實作 → 驗收
│   │   ├── ui-ux-pro-max/           第三方：配色、字型、風格探索（追蹤內容，不要手動改）
│   │   ├── frontend-design/         第三方
│   │   └── web-design-guidelines/   第三方
│   ├── vue/shadcn-vue/              第三方：shadcn-vue（追蹤內容，不要手動改）
│   ├── vue/  react/（已停用，不同步）  typescript-advanced-types/  i18n-localization/   第三方
├── api/
│   ├── elf-api-design/            ★ REST、狀態碼、ProblemDetails、分頁、/api/health
│   └── elf-api-contract/          ★ 前後端契約：api-contract.md ↔ types.ts ↔ C# DTO
├── backend/
│   ├── elf-dotnet/                ★ ASP.NET Core 10 專案結構、分層、DI、錯誤處理
│   ├── elf-sqlsugar/              ★ SqlSugar 5.x + PostgreSQL、多租戶、軟刪除、交易
│   ├── elf-postgresql/            ★ PG 18 命名、型別、UTC、遷移、備份
│   ├── elf-domain-modeling/       ★ 實體、聚合、審計欄位、結果 enum
│   ├── sqlsugar-docs/               第三方：SqlSugar API 查詢
│   └── supabase/                    第三方
├── desktop/
│   ├── elf-tauri/                 ★ Tauri 2 慣例、權限、自動更新、簽章金鑰
│   └── tauri-v2/                    第三方
├── cicd/
│   ├── elf-cicd-frontend/         ★ pnpm、lint、typecheck、Vitest 55%、Playwright
│   ├── elf-cicd-backend/          ★ dotnet test、coverlet 55%、Testcontainers
│   ├── elf-cicd-review/           ★ 每個 PR 的 Claude AI code review
│   ├── elf-cicd-versioning/       ★ 版號 PR 進 dev、在 release 上打 tag 發版
│   ├── elf-cicd-desktop/          ★ Tauri 三平台發佈、簽章、latest.json
│   └── elf-cicd-docker/           ★ Dockerfile、nginx、compose、GHCR
├── testing/
│   ├── elf-unit/                  ★ 測試放哪、命名、AAA、覆蓋率 line 55%
│   ├── elf-integration/           ★ WebApplicationFactory + Testcontainers PG 18
│   ├── elf-e2e/                   ★ Playwright、POM、mock 模式
│   ├── elf-allure-report/         ★ Allure 3 報告
│   └── unit-test-vue-pinia/         第三方：Vue 3 + Vitest + Pinia 單元測試（追蹤內容，不要手動改；與 elf-unit 衝突時以 elf-unit 為準）
├── mcp/
│   ├── elf-mcp-knowledge/         ★ 新增知識庫到 MCPJungle（主流程、命名 <書名>-<語言>）
│   ├── elf-mcp-book/              ★ 書籍素材（mcpjungle/books/<書名>/source/）與「挑一份」用 import.ts 上架成語料
│   ├── elf-mcp-server/            ★ 寫 MCP server
│   └── elf-mcp-gateway/           ★ MCPJungle 註冊與部署
├── workflow/
│   ├── elf-orca-remote/           ★ Orca 遠端 Ubuntu 測試主機部署、KVM、Docker Sandboxes 驗證
│   ├── elf-team-rule/             ★ git 分支規範（三種 repo 類型）、release CI/CD 核對、分支對齊、Plan 容量
│   ├── elf-linear-superspec/      ★ Linear [Spec]/[Plan]/[維運] 生命週期與既有工作單續做
│   ├── elf-superspec/             ★ 新需求入口，依目標 repo 分流至 Linear 與 OpenSpec 規格層
│   └── elf-pre-submit-review/     ★ 提交前逐專案審查：七角度、三級嚴重度、可提交／先修
├── tools/
│   ├── elf-file-search/           ★ 找檔案：es、專案內 Glob／Grep／rg、禁止掃整顆磁碟
│   ├── elf-codegraph/             ★ 讀程式碼：有索引先用 codegraph、改動前查影響範圍、worktree 建索引
│   ├── orca-browser/              Orca 分頁操作與驗證、Mac 連接遠端沙箱、macOS 原生螢幕錄影
│   └── agent-browser/  find-skills/  project-planner/  audit-website/   第三方工具（find-skills、project-planner 已停用，不同步）；code-review-skill/ 是追蹤內容，不要手動改
├── agents/                        ★ 團隊 AI 助手（見下方與 agents/README.md）
├── skillshare/                      skillshare 內建 skill（由 `skillshare update skillshare` 更新）
├── _superpowers/                    追蹤 repo：obra/superpowers（開發流程 skill）
├── _openspec/                       追蹤 repo：Fission-AI/OpenSpec（規格 skill）
├── _vuejs-ai-skills/                追蹤 repo：vuejs-ai/skills（Vue 官方 skill；與 elf-vue 衝突時以 elf-vue 為準）
├── scripts/elf-search-guard.*       擋從根目錄或整顆磁碟遞迴搜尋的 hook（說明見 docs/search-guard.md）；凍結副本，正本在 elf-team-tools
├── scripts/validate.sh              提交前檢查
├── scripts/release-ff.*             發版快轉 dev → release → main（發版審計員用）；凍結副本，正本在 elf-team-tools
├── scripts/release-cleanup.*        發版後依單號清理分支與 worktree（清理實作者用）；凍結副本，正本在 elf-team-tools
├── scripts/elf-guard.*、elf-approval.cjs、make-hooks-yaml.cjs   superpowers 階段 Guard hooks 與核准憑證建立器（說明見 docs/superpowers/guard.md）
├── scripts/elf-sessionstart.cjs     Guard 的 SessionStart hook（說明見 docs/superpowers/guard.md）
├── scripts/elf-guard-muse.*         同一套 Guard 的 Muse Code 轉接，只裝在有 Muse 的電腦（說明見 docs/superpowers/guard.md 的「Muse Code」）
├── scripts/git-guard/               擋推錯 release／main／dev 的 git hook（說明見該目錄的 README.md）；凍結副本，正本在 elf-team-tools
├── orca.yaml                        Orca 專案預設：worktree 設定腳本與各工作區的環境設定（Vercel Sandbox、SSH 主機）
├── scripts/orca-setup.sh            Orca worktree 設定：檢查工具，並在 git 目錄寫入該 worktree 專用的 skillshare 設定
├── scripts/orca-vm-run.sh           orca.yaml 經它執行生命週期腳本：elf-team-tools 安裝用 clone 夠新就用它的，否則用凍結副本
├── scripts/orca-vm/                 上述環境設定的生命週期腳本，由 Orca 在使用者電腦執行（說明見該目錄的 README.md）；凍結副本，正本在 elf-team-tools
├── evals/                           各 skill 的壓力情境與 RED／GREEN 紀錄，不是 skill
├── extras/agents-md/                全域規範摘要，由 skillshare extras 同步（安裝見第 7-2 步）
├── extras/orca-bots/              ★ Orca 插件：團隊機器人範本（安裝見 extras/orca-bots/README.md）
├── orca-catalog.json                Orca 插件目錄，讓同事用連結安裝上面的插件
└── docs/                            截圖與 docs/superpowers/（Guard 說明、狀態檔）
```

★ = 團隊規範（名稱都以 `elf-` 開頭）；其餘為第三方或工具。

### 同步到 AI 工具後的名稱

每個目標都用 skillshare 的 `standard` 命名（Eddie 2026-12-20）：skill 用它自己的名稱，不帶分類資料夾，
例如 `frontend/elf-vue/` → `elf-vue`、`_superpowers/skills/brainstorming/` → `brainstorming`。
Claude 的 skill 清單、agent 的 `skills:` 欄位、規範與機器人範本都用這個名稱。
預設的 `flat` 命名會變成 `frontend__elf-vue`，團隊不用；設定方法見下方「新同事第一次安裝」。

### 同步到哪些工具

| 工具 | skills | agents |
|---|---|---|
| Claude Code | `~/.claude/skills` | `~/.claude/agents`（`skillshare sync agents`） |
| Codex | `~/.codex/skills`（也讀 `~/.agents/skills`，維持 `skills off`） | — |
| Qwen Code | `~/.qwen/skills`（也讀 `~/.agents/skills`，維持 `skills off`） | — |
| Grok | `~/.grok/skills` | — |
| Trae | `~/.trae/skills` | — |
| DeepSeek（skillshare target `deepseek-harness`） | `~/.dsh/skills`（也讀 `~/.agents/skills`，維持 `skills off`） | — |
| 通用（Orca 等） | `~/.agents/skills` | — |

**Orca 機器人用哪個 agent 跑，那個 agent 就要讀得到團隊 skill。** 機器人範本只帶角色自己的規則（`SOUL.md` 和少數 skill），
`elf-linear-superspec`、`elf-team-rule` 這些團隊 skill 要靠該 agent 讀的 skills 資料夾提供。
讀不到時不會有錯誤訊息，機器人照樣能跑，只是讀不到團隊規範。

多數 agent 除了自己的資料夾，也讀通用的 `~/.agents/skills`（target `universal`）。這類 agent 自己的 target 要維持
`skills off`：兩邊都開，同一個 skill 會出現兩次，skill 清單的 token 也加倍（`skillshare` skill 的 `references/targets.md`「Skills Off」）。
所以 `skillshare status` 顯示 `skills off` 不代表有問題。

- 先確認 `universal` 有開：`skillshare status` 的 `universal` 那一列要有 `linked`。
- 檢查機器人讀不讀得到：對它開新聊天，請它逐字貼出 `elf-linear-superspec` 的 `description`，並說明是從哪個路徑讀到的。
  只問「看不看得到」不夠，它可能憑名稱就回答有。已開著的聊天不會重新載入 skill。
- 確定讀不到（那個 agent 不讀 `~/.agents/skills`）才開它自己的 target：
  `skillshare target <名稱> --skills=true`，再 `skillshare sync`，然後開新聊天再檢查一次。
- 檢查結果是同一個 skill 出現兩次時，把那個 agent 自己的 target 關掉：`skillshare target <名稱> --skills=false`。
- 這是每台電腦各自的設定，不會跟著 repo 同步。

2026-12-18 查到的情況，都還沒有在機器人上實測：

| Agent | 讀不讀 `~/.agents/skills` | 依據 |
|---|---|---|
| DeepSeek（`deepseek-harness`） | 讀 | `skillshare` skill 的 `references/targets.md` |
| Qwen Code | 讀 | Qwen Code 安裝目錄裡的 `docs/features/skills.md`：「Qwen Code also reads personal Skills from `~/.agents/skills/`」 |
| Codex | 讀 | `skillshare` skill 的 `references/targets.md`、`references/status.md` |
| OpenCode、CodeBuddy、Gemini CLI | 程式裡有這個路徑 | 沒有文件依據，也沒有跑過 |

---

## 團隊 agents（AI 助手）

| Agent | 用途 | 預先載入的規範 |
|---|---|---|
| `elf-frontend-dev` | 寫 Vue 前端 | elf-stack、elf-vue、elf-ui-pattern、elf-api-contract、elf-unit |
| `elf-backend-dev` | 寫 .NET 後端 | elf-stack、elf-dotnet、elf-sqlsugar、elf-postgresql、elf-api-design、elf-unit |
| `elf-ui-designer` | UI 設計、交接包、設計驗收 | elf-ui-design、elf-ui-pattern |
| `elf-devops` | CI/CD、Docker、發版 | elf-stack、elf-cicd-frontend / backend / review / versioning、elf-team-rule |
| `elf-mcp-knowledge` | 新增知識庫到 MCPJungle | elf-mcp-knowledge、elf-mcp-book、elf-mcp-gateway |
| `elf-reviewer` | 唯讀審查：抓違規與「被簡化」 | 依變更內容自行載入 |
| `168-*`（4 個） | 168小隊：OPNsense 文件翻譯審查 | — |

用法：在 Claude Code 說「用 elf-backend-dev 新增一個訂單查詢 API」。
詳細說明、每個 agent 能用的工具、如何新增 agent：見 [agents/README.md](agents/README.md)。

---

## 規範怎麼寫（新增或修改 skill）

1. 放在對應分類下：`<分類>/elf-<名稱>/SKILL.md`，資料夾名 = frontmatter `name:`。
2. frontmatter：
   ```yaml
   ---
   name: elf-<名稱>
   description: |
     一句說明 + 明確觸發條件：當任務涉及…時觸發。
   metadata:
     version: 1.0.0
     owner: Elf Express
   ---
   ```
3. 內文（繁體中文，程式碼英文）固定章節：
   1. 何時使用　2. 固定規則（編號 MUST / MUST NOT，每條附「為什麼」）　3. 標準範本（可直接複製）
   4. 禁止簡化（建議）　5. 檢查清單　6. 常見錯誤　7. 待確認（查不到的一律列這裡，**不准猜**）
4. SKILL.md 控制在約 400 行內；長範本放 `references/` 或 `templates/` 並連結。
5. 版本數字只寫在 `elf-stack`，其他 skill 引用它。
6. 提交前：`bash scripts/validate.sh`（命名、格式、同步預覽、安全稽核）。
7. 開 PR 到 `dev`，**不要直接推 `dev`、`release`、`main`**；PR 會跑 Claude AI code review。分支流程見 [BRANCHING.md](BRANCHING.md)。

---

## 忽略規則

| 檔案 | 用途 | 進 git？ |
|---|---|---|
| `.skillignore` | 團隊共用：哪些 skill 資料夾不同步（目前排除 `_openspec/test` 下的 OpenSpec 測試資料，`extras/`，裡面有 Orca bot 的 `SKILL.md`，已移除的 `_addyosmani-agent-skills`，以及 2026-12-18 停用的四個第三方 skill，見 AGENTS.md；`docs/`、`scripts/`、`agents/`、`evals/` 沒有 `SKILL.md`，不用列） | 是 |
| `.skillignore.local` | 本機覆寫（例：`!/skillshare`、`.kilo/`，或排除吃常駐預算的大型第三方包） | 否 |

> VS Code 的 Kilo Code 擴充會在 repo 裡建 `.kilo/worktrees/`，已被忽略；不用 Kilo 可直接解除安裝。

---

## 常用指令

| 指令 | 做什麼 |
|---|---|
| `skillshare status` | 看來源、各目標、追蹤 repo 的狀態 |
| `skillshare sync` | 同步 skills 到所有 AI 工具 |
| `skillshare sync agents` | 同步 `agents/` 到 Claude Code（新增、刪除 agent 或用 copy 模式時執行；`--dry-run` 預覽） |
| `skillshare pull` | 手動從 GitHub 拉最新規範並同步 skills（agents 另跑 `skillshare sync agents`）；裝了自動更新就不需要 |
| `node scripts/elf-auto-update.cjs --status` | 看自動更新的排程與上次結果（見「自動更新」） |
| `skillshare update _superpowers` | 更新 superpowers（首次安裝見上方第 2-1 步） |
| `skillshare update tools/code-review-skill` | 更新 code-review-skill（Windows 要關 `core.autocrlf`，見 AGENTS.md 的 Gotchas） |
| `skillshare update _vuejs-ai-skills` | 更新 Vue 官方 skill（首次安裝見上方第 2-3 步） |
| `skillshare update _openspec` | 更新 OpenSpec skill（首次安裝見上方第 2-2 步；被 audit 擋下時先讀 finding，確認是誤報才加 `--force`） |
| `skillshare upgrade --cli` | 只升級 skillshare CLI。內建 skill（`skillshare/`）由團隊在開發分支用 PR 升級；不要在 source 目錄跑 `skillshare upgrade` 或 `--skill`，會改到團隊檔案 |
| `skillshare audit` | 安全稽核（prompt injection、外洩） |
| `skillshare ui` | 開網頁儀表板 `http://127.0.0.1:19420` |
| `skillshare doctor` | 診斷設定問題 |

---

## License

MIT
