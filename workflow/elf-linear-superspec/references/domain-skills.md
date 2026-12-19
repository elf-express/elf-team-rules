# 依改到的檔案載入領域 skill

（Eddie 2026-12-20 決定。寫程式的 worker 與 PR 審查用；寫 Spec／Plan 的規格草擬與審計不載入領域 skill。）

為什麼：2026-12-20 前 30 天，這台電腦的 Claude 對話裡，skill 被呼叫 459 次，領域 skill（.NET、Vue、測試、CI）合計不到 10 次。步驟 4 與實作者範本原本沒有寫要載入哪一個，`elf-team-rule` 第 2 條只寫「依任務載入對應的領域 skill」。全部載入也不對：每個 skill 的內容都佔對話空間，規格草擬用不到程式的寫法。

量法（只有 Eddie 的一台電腦，Codex 的紀錄沒算）：`skillshare analyze claude` 列出 115 個 skill 中 99 個 30 天沒用；呼叫次數是數 `~/.claude/projects/` 下 30 天內修改過的 `*.jsonl`，每一個 `type` 為 `tool_use`、`name` 為 `Skill` 的項目算一次，依 `input.skill` 分組。

**做法**：開工時看 Plan 的檔案清單（單一開發工作單看「修正方式」），每一列符合的都載入；做到一半改到清單外的檔案，再對一次。實作者派 worker 時把要載入的名稱寫進給 worker 的指示。PR 審查審 diff 時照同一張表載入。

| 改到的檔案或內容 | 載入 |
|---|---|
| `server/` 下的 `.cs`、`.csproj`、`.slnx`、`Directory.*.props`、`appsettings*.json` | `backend__elf-dotnet` |
| SqlSugar 的查詢、實體屬性（`SugarTable`、`SugarColumn`）、交易 | `backend__elf-sqlsugar` |
| 新增或修改實體、Value Object、多租戶與軟刪除欄位 | `backend__elf-domain-modeling` |
| 資料表、索引、遷移 SQL、PostgreSQL 連線字串 | `backend__elf-postgresql` |
| endpoint 的路由、HTTP method、狀態碼、錯誤格式、分頁參數 | `api__elf-api-design` |
| request／response 形狀、`apps/src/api/types.ts`、`docs/api-contract.md`、mock 資料 | `api__elf-api-contract` |
| `.vue`、`apps/` 下的 `.ts`、Pinia store、composable | `frontend__elf-vue` |
| UI 文字、locale JSON、`t()`、中文輸入 | `frontend__elf-i18n` |
| 可重用元件、表單、ARIA、載入／空／錯誤三態 | `frontend__elf-ui-pattern` |
| 依設計稿或 `docs/design/` 交接包做畫面 | `frontend__design__elf-ui-design` |
| `src-tauri/` | `desktop__elf-tauri` |
| 單元測試（`*.test.ts`、`server/tests/<Project>.Tests/`） | `testing__elf-unit` |
| 整合測試（`*.IntegrationTests/`、Testcontainers） | `testing__elf-integration` |
| `e2e/`、`playwright.config.ts` | `testing__elf-e2e` |
| 測試報告、`allurerc.*` | `testing__elf-allure-report` |
| `.github/workflows/` | 依 job：`cicd__elf-cicd-backend`、`cicd__elf-cicd-frontend`、`cicd__elf-cicd-docker`、`cicd__elf-cicd-desktop`、`cicd__elf-cicd-review`、`cicd__elf-cicd-versioning`、`cicd__elf-cicd-docs` |
| `Dockerfile`、`docker-compose*.yml`、`nginx.conf` | `cicd__elf-cicd-docker` |
| 任何 `uses:` 行、套件或 runtime 版本（`package.json` 的 `engines`、`global.json`、`Directory.Packages.props`、image tag） | `stack__elf-stack` |
| MCP server、`mcpjungle/` | `mcp__elf-mcp-server`、`mcp__elf-mcp-gateway`、`mcp__elf-mcp-knowledge`、`mcp__elf-mcp-book`（依該 skill 的觸發條件） |

**表上沒有的**：例如 Java 或 SQL Server，團隊目前沒有對應的 skill，就不載入，不拿別的語言的 skill 代替。

**留下紀錄**：步驟 6 的測試報告留言加一行 `領域 skill：<名稱>`；一個都沒有就寫 `領域 skill：無（<原因>，例如 Java，團隊沒有）`。PR 審查在審查留言寫同一行。
