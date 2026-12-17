# Orca 機器人範本（插件）

團隊角色的 Orca bot 範本，做成 Orca 側欄面板：有分區、搜尋與詳細說明，按「使用範本…」預覽後安裝。
Orca 的插件格式目前沒有「bot 範本」這個類型，所以這些範本不會出現在 Orca 內建的 **Browse templates**，只在這個面板裡
（提案中：`stablyai/orca` issue 54535，2026-12-16 查）。

| 範本 | 角色 | 分區 | 以 Orca 哪個內建範本建立 |
|---|---|---|---|
| `spec-drafting` | 規格草擬：把 Eddie 的需求寫成 Spec 與 Plan。 | 規劃與文件 | `spec-drafts` |
| `auditor` | 規格審計：審 Spec 與 Plan，核准開工。 | 規劃與文件 | 無 |
| `uiux-designer` | UIUX 設計師：需要時畫流程圖或操作畫面。 | 規劃與文件 | 無 |
| `dispatcher` | 統籌：收到核准的計畫，建好工作樹，依先後派工。 | 程式設計 | 無 |
| `implementer` | 實作者：照核准的計畫寫程式，把 PR 送到審查通過。 | 程式設計 | 無 |
| `pr-review` | PR 審查：審草稿 PR，再複審正式 PR，通過後請 Eddie 合併。 | 程式設計 | `pr-review` |
| `release-review` | 發版審查：查出還沒發版的合併，Eddie 選了才發版。 | 發布與 CI | `release-notes` |
| `workspace-cleanup` | 工作區清理：Eddie 叫它時，清掉已發版的工作樹與分支。 | 維運 | `workspace-cleanup` |
| `test-driver` | 試車員：實際操作畫面錄影給 Eddie 看，要修就自己開單。 | 程式設計 | 無 |
| `test-auditor` | 試車審計員：審試車組的小修正單，通過才開工。 | 規劃與文件 | 無 |
| `test-implementer` | 試車實作者：照核准的小修正單寫程式，把 PR 送到審查通過。 | 程式設計 | 無 |
| `test-pr-review` | 試車 PR 審查：審草稿 PR，再複審正式 PR，通過後請 Eddie 合併。 | 程式設計 | 無 |
| `security-check` | 安全性檢查：查已上線的程式，只回報 Eddie。 | 程式設計 | `security-check` |
| `bug-investigation` | 錯誤調查：重現錯誤、找出根因，寫成小修正單。 | 程式設計 | `bug-investigation` |
| `fix-auditor` | 修復審計員：審修復組的小修正單，通過才開工。 | 規劃與文件 | 無 |
| `fix-implementer` | 修復實作者：照核准的小修正單寫程式，把 PR 送到審查通過。 | 程式設計 | 無 |
| `fix-pr-review` | 修復 PR 審查：審草稿 PR，再複審正式 PR，通過後請 Eddie 合併。 | 程式設計 | 無 |

上表依主線、試車組（`test-*`）、暗線修復組（安全性檢查、錯誤調查、`fix-*`）排列。內建範本寫「無」的，
在 Orca 先用英文名建立（例如 `Fix auditor`，資料夾就是 `fix-auditor`），建好再改中文名；直接用中文名建立，
資料夾會變成 `bot-4` 這類名稱。機器人名稱不能重複，交棒是照名稱找人。寫程式的和審 PR 的要用不同模型。

角色的規則以 `workflow__elf-linear-superspec` 的 `references/orca-roles.md` 與 `workflow__elf-team-rule` 為準；範本與它們不同時，改範本。

## 使用

**面板**：載入插件後開啟。它用自己的 Node 程式讀寫 `~/.orca/bots/`，權限等同你的帳號，所以 Orca 會先列出權限並要求核准。

```bash
orca plugin dev load extras/orca-bots
```

1. 還沒有 bot：面板有一行 `orca bot create --offer …`，請任一個 bot 執行，再按它顯示的卡片建立。也可以在 Orca 用上表的內建範本建立。
2. 選範本 → 選 bot → **使用範本…** → 看會變更的檔案 → **安裝**。

**命令列**（內容與面板相同，不用載入插件）：

```bash
node extras/orca-bots/cli.mjs
node extras/orca-bots/cli.mjs install workspace-cleanup workspace-cleanup --dry-run
```

第一行列出範本與這台的 bot 資料夾；第二行最後一個名稱是 bot 資料夾，拿掉 `--dry-run` 才會寫入。

只寫 `SOUL.md` 與範本的 `skills/<名稱>/SKILL.md`；`bot.json`、`AGENTS.md`、`CLAUDE.md`（Orca 管理）、`MEMORY.md`、`memory/` 與 bot 的其他能力不動。
被取代的檔案先備份到 `~/.orca/elf-bot-backups/<bot>/`。bot 自己改過的 `SOUL.md` 會被蓋掉，安裝前先看預覽。
排程與連接器（GitHub、Linear）帶不過去，要在 Orca 設定。Orca 在下一輪對話帶入新的 `SOUL.md`（依原始碼，未實測）；Windows 未實測。

## 修改或新增範本

```text
templates/<範本>/
├── template.json            面板顯示的內容：英文原文 + translations.zh-Hant
├── SOUL.md                  bot 讀的內容（英文）
└── skills/<名稱>/SKILL.md   選用：bot 的能力（英文）
```

- 英文是原文，`zh-Hant` 只影響面板顯示；Orca 介面是中文時顯示繁中，其他語言顯示英文。`SOUL.md` 有寫明用繁中回答。
- `SOUL.md` 必須逐字包含 `template.json` 的 `line`、`watches`、`does`、`reports`。欄位缺漏、翻譯不齊或兩邊不一致時，範本載入會失敗並說明原因。
- `shareUrl` 放 Orca 的分享連結。連結由擁有者在 Orca 分享 bot 產生，有連結的人都能複製；沒有就填 `null`，面板不顯示。
- MUST NOT 放金鑰、token、`.mcp.json` 或個人記憶。
- 不用 skillshare extras 同步到 `~/.orca/bots`（2026-12-16 以 0.38.6 實測）：`merge` 建的是 symlink，Orca 不載入本身是 symlink 的 `SKILL.md`（依原始碼）；`copy` 遇到內容不同的既有檔會略過，`--force` 會覆寫但不備份。
- `.skillignore` 的 `/extras` 讓這裡的 `SKILL.md` 不會變成團隊 skill，MUST NOT 移除。

改完執行：

```bash
orca plugin test extras/orca-bots
```

```bash
orca plugin check extras/orca-bots
```
