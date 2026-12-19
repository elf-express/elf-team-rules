---
name: elf-codegraph
description: |
  Elf Express 團隊 AI 讀程式碼規範：專案有 CodeGraph 索引（`.codegraph/`）時，看懂程式、找呼叫者、查修改影響範圍一律先用
  codegraph，再用 Grep 補查；刪除或改簽名前必查影響範圍，且不得只憑「查無呼叫者」就刪程式。
  當任務涉及看懂既有程式碼、「這段誰在用」、「改了會影響哪裡」、追呼叫路徑、重構、改函式簽名、刪除疑似沒用的程式碼、
  PR 審查時查影響範圍、開新 worktree 後要讀程式，或提到 codegraph、`.codegraph/` 時觸發。
metadata:
  version: 1.1.0
  owner: Elf Express
---

# Elf Express 讀程式碼規範（elf-codegraph）

CodeGraph 把專案的函式、類別、呼叫關係建成本機索引，一次查詢就回原始碼、呼叫者與相關測試。
本 skill 管「怎麼看懂程式碼」；不知道檔案放在哪，用 `tools__elf-file-search`。

## 1. 何時使用

- 要看懂一段既有程式，或追「從哪裡呼叫到哪裡」
- 準備改函式簽名、搬移、重構或刪除程式碼
- 審查 PR，要確認改動影響到誰、有沒有漏改
- 剛開好 worktree，準備開始讀程式

不適用：讀 Markdown 規則、Spec、設定值或 i18n 文案（索引以程式碼為主）；已經知道要改哪個檔的小修改，直接開檔即可。

## 2. 固定規則

1. 專案根目錄有 `.codegraph/` 時，看懂程式或找呼叫關係 MUST 先用 codegraph：有 MCP 工具 `codegraph_explore` 就用它（列為 deferred 時先用工具搜尋載入），沒有就用命令列 `codegraph explore "<符號或檔名>"`。
   為什麼：一次拿到原始碼、呼叫者與測試，不必反覆 grep、開檔，也較不會漏掉呼叫者。
2. 查詢 MUST 用符號名、檔名或程式裡的字，不要用整句中文問題。
   為什麼：它比對名稱與字詞，不懂語意。
3. 改簽名、搬移、重構或刪除前，MUST 查影響範圍（`codegraph impact <符號>` 或 `codegraph callers <符號>`），並逐一處理查到的呼叫者。
   為什麼：AI 最常見的退化是改了 A 漏改 B，或把還有人用的功能當成多餘的簡化掉。
4. MUST NOT 只憑 codegraph「查無呼叫者」就刪程式或宣稱沒人用；刪除前 MUST 再用 Grep／`rg` 搜尋名稱與相關字串（路由、設定鍵、DI 註冊、反射）。
   為什麼：跨語言與執行時才決定的呼叫抓不全。實測前端 `fetch('/api/orders/…')` 沒有連到後端的 `MapGet("/api/orders/{id}")`，改 API 路徑時要另外搜尋路徑字串，並照 `api__elf-api-contract` 同步。
5. 用命令列查詢前，如果剛改過檔、切過分支或拉過新提交，MUST 先跑 `codegraph sync`。
   為什麼：命令列讀的是上次的索引。實測新增函式後沒有 sync，`explore` 直接回「不在索引裡」。MCP 伺服器會自己監看檔案並同步，但存檔後要等幾秒。
6. 新 worktree 沒有索引。主工作樹有 `.codegraph/`、而目前 worktree 沒有時，MUST 在 worktree 根目錄跑一次 `codegraph init -y --local-only`，不必再問使用者。
   為什麼：索引不會跟著 worktree 走，不建就等於整張單都沒用到工具。主工作樹有索引，代表使用者已決定這個專案要用；codegraph 訊息裡的「不要自行建索引」指的是使用者還沒決定的專案。
7. 主工作樹也沒有 `.codegraph/` 時，MUST NOT 自行建索引，也不安裝 codegraph（第 8 點）；照常用 Grep／Read 工作，專案大時可以建議使用者建一次。
   為什麼：要不要在專案用這個工具由使用者決定。
8. 沒裝 codegraph 時，只有下面兩種情況才安裝，安裝的是 `stack__elf-stack` 3.1 釘的版本：`npm install -g @colbymchenry/codegraph@<版本>`，要有 `npm`，不必再問使用者（Eddie 2026-12-20）：
   - 第 6 點適用（主工作樹有 `.codegraph/`），或使用者要求用 codegraph；
   - Orca 建 worktree 時跑的 setup 有這段：elf-team-rules 的 `scripts/orca-setup.sh`，以及 nginxWebUI、ELF.Modules 的 `orca.yaml`。這些 repo 已經決定要用，setup 會先裝好再建索引。

   其他情況（第 7 點：使用者沒決定要用的專案）MUST NOT 安裝，照常用 Grep／Read。MUST NOT 用 `codegraph install`，也不得裝別的版本；已經裝了別的版本只回報，不自行改版。裝不起來、命令失敗，或角色沒有命令列與 MCP 工具（例如唯讀的 `elf-reviewer`）時，MUST 改用 Grep／Read 把工作做完，不得因此停工。
   為什麼：專案已決定要用時，沒裝就等於整張單都沒用到工具，而版本由團隊釘好，照版本裝不必再問；沒決定的專案，安裝會在使用者電腦上全域多一個套件，卻因第 7 點不能建索引，等於白裝。`codegraph install` 會寫進全域的 AGENTS.md 等檔，那些檔連到 skillshare 的來源 clone，改了之後 `skillshare pull` 會拒絕（README 第 8-1 步）。這仍是加速工具，不是前置條件。
9. `.codegraph/` MUST NOT 提交。
   為什麼：索引是每台電腦自己的資料庫，提交只會造成雜訊與衝突。
10. codegraph 的結果 MUST NOT 當成驗證證據；測試、型別檢查與 PR 審查照舊。
    為什麼：它只說明程式怎麼連，不證明行為正確。

## 3. 標準範本

```bash
# 判斷目前 worktree 與主工作樹有沒有索引
MAIN=$(git worktree list --porcelain | sed -n '1s/^worktree //p')
ls -d .codegraph "$MAIN/.codegraph"

# 主工作樹有、這裡沒有：建一份（--local-only 會讓 .codegraph/ 完全不出現在 git status）
codegraph init -y --local-only

# 改過檔或切過分支後（只用命令列時需要）
codegraph sync

codegraph explore "OrderService GetOrderAsync"   # 原始碼＋呼叫路徑
codegraph callers GetOrderAsync                  # 誰呼叫它
codegraph impact GetOrderAsync                   # 改了會影響誰
codegraph affected server/OrderService.cs        # 哪些測試檔受影響
codegraph status                                 # 索引是否最新

# 刪除或改 API 路徑前的補查
rg -n "GetOrderAsync|/api/orders"
```

安裝與版本：版本見 `stack__elf-stack` 的 3.1；安裝步驟見 elf-team-rules 的 `README.md`「新同事第一次安裝」。

## 4. 禁止簡化

- MUST NOT 因為「只改一個函式」就略過第 3 點的影響範圍查詢。
- MUST NOT 把第 4 點的 Grep 補查拿掉，即使 codegraph 說沒有呼叫者。
- MUST NOT 因為 worktree 沒有索引就當作專案沒用 codegraph；先看主工作樹。

## 5. 檢查清單

- [ ] 有索引時先用了 codegraph，新 worktree 已照第 6 點建索引
- [ ] 用命令列時，改檔或切分支後跑過 `codegraph sync`
- [ ] 改簽名、重構、刪除前查過影響範圍，呼叫者都處理了
- [ ] 刪除程式或改 API 路徑前，用 Grep／`rg` 補查過
- [ ] `.codegraph/` 沒有進提交

## 6. 常見錯誤

| 現象 | 原因 | 正確做法 |
| -- | -- | -- |
| `CodeGraph isn't available here — no .codegraph/ index exists` | 這個資料夾沒有索引，常見於新 worktree | 主工作樹有索引就照第 6 點建；沒有就照第 7 點改用一般搜尋 |
| 剛寫的函式回 `Not in the index` | 命令列讀到舊索引 | `codegraph sync` 後再查 |
| `changed on disk after it was last indexed` | 同上，行號可能不準 | `codegraph sync` 後再查 |
| 前端 API 函式看不到對應的後端 endpoint | 前後端之間沒有程式呼叫關係 | 用 `rg` 搜尋 API 路徑 |
| `git status` 出現 `.codegraph/` | 建索引時沒加 `--local-only` | 在該處重跑 `codegraph init -y --local-only` |

## 7. 待確認

1. 以上行為於 2026-12-17 在 macOS、CodeGraph 1.6.7 實測（含一組 C# Minimal API＋Vue 小樣本）。Windows 與真正的產品專案尚未實測。
2. 團隊要不要統一關閉匿名使用統計（`codegraph telemetry off`）：未決定。官方說明不含程式碼、路徑與查詢內容。
3. 對開發速度與品質的實際效益：還沒有有無 codegraph 的對照紀錄。
