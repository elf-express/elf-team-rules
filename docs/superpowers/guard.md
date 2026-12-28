# Superpowers 階段 Guard

Guard 是 Claude Code 的 PreToolUse hook：分支 `e-<N>`（Orca）或 `<類型>/e-<N>-<英文短名>`（團隊規範，elf-team-rule 規則 10）的計畫未核准前，Write／Edit／MultiEdit／NotebookEdit 只允許寫入 `docs/superpowers/` 底下的檔案。Bash／PowerShell 只檢查指令裡有沒有核准目錄字串，不檢查實作檔寫入：用 `echo >`、`sed`、heredoc 寫實作檔不在 Guard 涵蓋範圍內。另有 SessionStart hook，新 session 開始時把狀態檔摘要注入。

- `scripts/elf-guard.cjs`：PreToolUse，matcher 為 `Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell`。
- `scripts/elf-sessionstart.cjs`：SessionStart，輸出 `[superpowers 狀態] ticket=… phase=… plan=… 核准=已核准|未核准`。
- `scripts/elf-approval.cjs`：核准憑證建立器（create／verify／revoke），由 AI 呼叫，見「核准憑證」。
- `scripts/elf-guard.hooks.yaml`：skillshare hooks entry，名稱 `elf-guard`，由 `scripts/make-hooks-yaml.cjs` 產生。
- `scripts/elf-guard-muse.cjs`、`scripts/elf-guard-muse.hooks.yaml`：給 Muse Code 用的轉接與它自己的 entry，見「Muse Code」。

## 判斷順序

由上而下，第一個符合的規則生效。Guard 自身發生例外時放行。

| # | 條件 | 結果 |
|---|---|---|
| 1 | Bash 或 PowerShell 指令含 `superpowers/approvals`（正斜線或反斜線，不分大小寫） | 擋 |
| 2 | 工具沒有 `file_path` / `notebook_path` | 放行 |
| 3 | 目標路徑含 `superpowers/approvals` | 擋 |
| 4 | 目標路徑往上找不到 `.git` | 放行 |
| 5 | 該 repo 目前 branch 不是 `e-<數字>`，也不是 `<類型>/e-<數字>-<英文短名>`（類型 `feat`、`fix`、`docs`、`chore`、`test`、`hotfix`；短名小寫英數字，以 `-` 連接；含 detached HEAD） | 放行 |
| 6 | 找不到對應狀態檔，或狀態檔 `ticket` 與 `plan` 都解析不出值 | 放行 |
| 7 | 核准憑證存在且通過格式檢查（九個必要欄位皆非空、`ticket`＝`plan`＝檔名、`approver_id` 在核准者名單內、`plan_hash` 為 sha256；若有 `plan_hash_version` 必須是 `prose-v2`） | 放行 |
| 8 | 目標在 repo 內的 `docs/superpowers/` 底下 | 放行 |
| 9 | 其餘 | 擋 |

規則 2 表示 Bash／PowerShell 在通過規則 1 後一律放行，實作檔寫入限制只對檔案寫入工具生效。規則 1 與 3 不看核准狀態，核准前後都擋。無害的 grep、commit 訊息只要含該字串也會被擋。核准憑證因此只能經核准憑證建立器寫入：建立器的指令不含核准目錄字串，由 node 自己算出路徑。

Task 子 agent 寫檔同樣會觸發 PreToolUse，適用上表所有規則。已實測：子 agent 用 Write 寫 `scripts/` 被 Guard 擋下。

擋下時的訊息：

- 規則 1：`Superpowers 階段 Guard：禁止用 Bash 或 PowerShell 存取 superpowers/approvals 核准目錄。核准憑證只能用核准憑證建立器（elf-approval.cjs）建立。`
- 規則 3：`Superpowers 階段 Guard：禁止用檔案工具寫入 superpowers/approvals 核准目錄。核准憑證只能用核准憑證建立器（elf-approval.cjs）建立。`
- 規則 9：`Superpowers 階段 Guard：E-<N> 計畫未核准，目前只能修改 docs/superpowers/ 底下的檔案。請先完成 spec／plan，由審計員在 Linear 或 Multica 留言核准後，用核准憑證建立器建立核准憑證，再繼續實作。`

規則 9 的訊息寫的是「計畫未核准」，但狀態檔在計畫核准後才建（見「狀態檔」），所以實際觸發多半是核准失效（「計畫已修改 vN」、「核准撤回」）或這台電腦還沒建憑證。

## 狀態檔

路徑：`docs/superpowers/state/E-<Spec>.yaml`，檔名用 Spec 編號。同一個 Spec 底下第二張以後的 Plan（elf-team-rule 規則 17）各建一份 `docs/superpowers/state/E-<Plan>.yaml`，檔名用該 Plan 的編號，`ticket` 仍填 Spec 編號；第一張 Plan 用的 `E-<Spec>.yaml` 不改。沒有 Spec 的 Plan（不到 8 個 Task，Eddie 2026-12-28）建 `docs/superpowers/state/E-<Plan>.yaml`，`ticket` 與 `plan` 都填該 Plan 的編號，核准憑證的 `spec` 是 `none`；不建時 Guard 依規則 6 放行，這張 Plan 沒有保護。

```yaml
ticket: E-367
phase: plan
plan: E-377
```

- `ticket`：Spec 編號；沒有 Spec 的 Plan 填 Plan 編號。
- `phase`：目前階段，SessionStart 摘要原樣顯示。
- `plan`：Plan 編號。建狀態檔時計畫已核准，所以一開始就填；核准憑證以此欄位的值命名。

Guard 用 `branchTicket()` 從分支名稱取出單號 N（`e-<N>` 或 `<類型>/e-<N>-<英文短名>`），再找狀態檔：

1. 先讀 `docs/superpowers/state/E-<N>.yaml`。
2. 沒有這個檔名時，掃 `state/*.yaml`（依檔名排序），取第一份 `plan` 等於 `E-<N>` 的檔案。

第二張以後的 Plan，分支 `e-<Plan>` 在第 1 步就讀到自己的 `E-<Plan>.yaml`，不經第 2 步。只放 `E-<Spec>.yaml` 時，它的 `plan:` 是第一張 Plan，第二張 Plan 的分支在兩步都對不到狀態檔，依規則 6 放行，核准前不受保護（E-386 底下的 E-396 就是這種情況）。把 `E-<Spec>.yaml` 的 `plan:` 改成第二張 Plan 也不行：第一張 Plan 的分支會因此對不到狀態檔。

`plan:` 沒填時，Plan 分支（`e-<Plan 編號>` 或 `<類型>/e-<Plan 編號>-…`）找不到狀態檔，Guard 不會擋。Spec 分支上 `plan:` 空白時視為未核准，會擋。

團隊流程（`elf-linear-superspec` 步驟 2）在建好 worktree 後就建狀態檔並 commit，`plan:` 一開始就填 Plan 編號；而 worktree、分支與狀態檔都要等 Plan 取得「計畫已核准」、核准憑證 `verify` 通過、相依條件確認之後才建立（E-424，2026-10-25，取代 E-369 原本「Spec 定案後先建」的設計）。核准前沒有該 Plan 的 worktree，Guard 在那個階段沒有保護對象；主目錄仍在，但它的分支不是 `e-<N>` 或 `<類型>/e-<N>-<英文短名>`，依規則 5 一律放行，核准前不在主目錄寫實作檔是靠 elf-team-rule 規則 31 與 elf-linear-superspec 步驟 3 第 1 項，不是靠 Guard。狀態檔的實際作用在核准之後：Plan 留言「計畫已修改 vN」或「核准撤回」、憑證被 `revoke` 之後，憑證不再通過規則 7，Guard 依規則 9 重新擋住 `docs/superpowers/` 以外的寫入。單一開發工作單與 hotfix 不建狀態檔，分支單號對不到任何狀態檔，依規則 6 放行。

狀態檔合進 `dev` 後留著當紀錄，不刪。之後的分支只要沿用同一個 Spec 或 Plan 編號，Guard 一樣會管。核准憑證只存在建立它的那台電腦；換一台電腦時，由規格審計在那台電腦依同一則核准留言再建一份（實作者不自己建，見 `elf-linear-superspec` 步驟 3 第 9 項），建好之前這類分支在 `docs/superpowers/` 以外的寫入會被擋。

## 核准憑證

**Linear 或 Multica 上的核准留言是正本，憑證只是快取。** 本機的 `~/.claude/superpowers/approvals/E-<Plan>.yaml` 叫「核准憑證」，只是讓離線的 Guard 讀得到的快取，不是核准本身；狀態檔裡若有 `approved_by_auditor` 之類的欄位，也只是顯示用，Guard 不看。

### 有效的核准留言

- 在對應的 Plan 上（Linear 的 Plan issue，或 Multica 的 Plan issue）。
- 作者 id 在核准者名單 `APPROVER_IDS` 內（不比對顯示名稱）：
  - Linear：user ID `f7c5792e-6252-49dd-8210-b15b30c5229d`（Eddie），留言欄位 `author.id`。
  - Multica：Gatekeeper agent id `2c8a076b-e4c0-4fc7-81b9-3ea21cd3ac82`，或 Eddie 的 Multica 帳號 `a02b935e-1138-4e81-861f-377086a05478`；留言欄位 `author_id`；留言 id 是 Multica 的 comment id。
- 文字開頭符合「計畫已核准（YYYY-MM-DD，審計員：<模型>）」或「計畫已核准 vN（…）」。
- Eddie 本人（Linear 或 Multica 帳號）可以只寫「計畫已核准」或「計畫已核准 vN」（可帶句號），下一行可以接「執行方式：…」，除此之外不能有其他文字：核准日取留言的台北日期，審計員記 `Eddie`；沒寫版號時核准的是留言當下的最新版。Gatekeeper 等代理仍要寫完整格式。
- Eddie 本人的留言中，若有一整行剛好是「決議：核准執行」（multica 輸入框的「決議」下拉送出的），也算核准，核准的是留言當下的最新版；「決議：再議討論」不算核准。
- 留言依 `createdAt`（Multica 為 `created_at`）由舊到新判斷：「計畫已修改 vN」之後要有版號 ≥ N 的「計畫已核准 vN」才算；「核准撤回」之後要有新的核准留言才算。這兩種留言不限作者。

Linear／Multica 讀不到、找不到有效留言或欄位不完整時，一律不建立憑證、不開工。

id 比對只能排除其他帳號與其他 agent。Linear MCP 以 Eddie 的帳號發言，AI 與規格審計 session 的留言作者也都是 Eddie；Multica 上任何能以 Gatekeeper 身分發言的 run 也會通過比對。所以它不是人類身分驗證，也不是防止 AI 自我核准的安全邊界。A 方案的保障是流程提醒與事後稽核，不是不可偽造的授權。

### 憑證欄位

| 欄位 | 意義 |
|---|---|
| `ticket` | Plan 編號，與檔名 `E-<N>` 相同 |
| `plan` | Plan 編號，與 `ticket` 相同 |
| `spec` | Spec 編號 `E-<數字>`；沒有 Spec 的 Plan（不到 8 個 Task，Eddie 2026-12-28）寫 `none` |
| `approver_id` | 核准留言作者的 id（Linear user ID 或 Multica Gatekeeper agent id），必須在核准者名單內 |
| `linear_comment_id` | 那則「計畫已核准」留言的 id；Multica 來源也存在這欄（欄位名不改） |
| `comment_created_at` | 該留言的 `createdAt`（Multica 為 `created_at`）原字串 |
| `approved_at` | 留言文字裡的日期，`YYYY-MM-DD` |
| `auditor` | 留言文字裡的審計員 |
| `plan_hash` | 核准時 Plan 描述正規化後的雜湊，`sha256:` 加 64 個小寫十六進位 |
| `plan_hash_version` | 選填（E-568，2026-12-14）；新憑證寫 `prose-v2`，代表 `plan_hash` 用 Markdown 散文限定的正規化。舊的九欄位憑證沒有此欄，仍視為有效並沿用舊雜湊相容 |

九個必要欄位缺任一欄、`ticket` 或 `plan` 與檔名不同、`approver_id` 不在核准者名單內、`spec` 不是 `E-<數字>` 也不是全小寫的 `none`、`plan_hash` 格式不對，或 `plan_hash_version` 不是 `prose-v2`，Guard 都視為未核准；`spec` 那一行不寫也一樣未核准，沒有 Spec 要明寫 `none`。E-377 的舊四欄位核准檔（`ticket`、`approved_at`、`auditor`、`linear_comment_id`）因此一律視為未核准，不做相容。

### 建立器用法

AI 取 Plan 描述與全部留言，寫成 repo 外的暫存 JSON（例 `%TEMP%/E-<N>-approval.json`）。兩種來源擇一，留言陣列也可混用兩種形狀，建立器會先把每則留言統一成 Linear 形狀再判斷。描述不能混用：同一張 Plan 的 `create` 與之後每一次 `verify`，`description` MUST 取自同一個來源，否則雜湊可能不同（E-622，2026-12-18）。`workflow/elf-linear-superspec` 步驟 3 第 9 項規定用 Linear MCP；Multica 那一種只在整張 Plan 的建立與驗證都在 Multica 上做時使用，Multica 與 Linear MCP 的描述原文是否相同沒有比對過：

Linear：用 Linear MCP 讀 issue 描述與留言。不要用 `orca linear issue` 的描述：兩個來源對 issue 提及的寫法不同，雜湊也不同（E-622，2026-12-18：同一份描述兩個來源算出 `1737391f…` 與 `7d7efba5…`）。建立器只把 Markdown 的 Linear issue 連結正規化成純文字 `E-<n>`，`<issue>` 標籤則只留 `id` 屬性、標籤保留；E-622 的留言記載 Linear MCP 回的是 `<issue id="…" label="…" href="…" />`、`orca linear issue --json` 回的是 Markdown 連結（該單的 `orca` 描述實測有 0 個 `<issue` 標籤）。差異的原因：同一張單的 issue 提及，Linear MCP 回成 `<issue id="…" label="E-<n>" href="…" />`，`orca linear issue --json` 回成 Markdown 連結 `[E-<n>](https://linear.app/…)`（2026-12-25 逐行比對 E-763：81 行只差這一行的兩個提及；E-556 也只差 4 個提及，其他富文字型態沒有比對）。所以仍然只用 Linear MCP，`create` 與每一次 `verify` 用同一個來源。

`spec` 鍵：有 Spec 的 Plan 填 `E-<Spec>`；沒有 Spec 的 Plan（不到 8 個 Task）整個不放這個鍵，建立器在憑證寫 `spec: none`。有放就必須是 `E-<數字>`：`"none"`、空字串、`null`、數字或其他寫法都被拒、不寫憑證，不要自己填一個 Spec 編號。`verify` 的輸入要和 `create` 一樣有或沒有這個鍵：沒有 Spec 的憑證配上有 `spec` 的輸入（或反過來）一律不通過，動作 `stop`。

```json
{ "plan": "E-<N>", "spec": "E-<Spec>", "description": "<Linear 上的 Plan 描述原文>", "comments": [ { "id": "…", "body": "…", "createdAt": "…", "author": { "id": "…" } } ] }
```

Multica：`description` 貼 `multica issue get E-<N> --output json` 的 `description`，`comments` 直接貼 `multica issue comment list E-<N> --output json` 的整個輸出（欄位 `id`、`content`、`created_at`、`author_id`，其餘欄位忽略）：

```bash
multica issue get E-<N> --output json > "$TEMP/E-<N>-issue.json"
multica issue comment list E-<N> --output json > "$TEMP/E-<N>-comments.json"
node -e '
const fs = require("node:fs"); const [issue, comments, spec, out] = process.argv.slice(1);
const i = JSON.parse(fs.readFileSync(issue, "utf8"));
fs.writeFileSync(out, JSON.stringify({ plan: i.identifier, spec, description: i.description, comments: JSON.parse(fs.readFileSync(comments, "utf8")) }));
' "$TEMP/E-<N>-issue.json" "$TEMP/E-<N>-comments.json" E-<Spec> "$TEMP/E-<N>-approval.json"
```

沒有 Spec 的 Plan 用這段時，把 `spec` 從 `JSON.stringify({ … })` 裡拿掉，不要傳空字串。

```json
{ "plan": "E-<N>", "spec": "E-<Spec>", "description": "<Multica 上的 Plan 描述原文>", "comments": [ { "id": "…", "content": "…", "created_at": "…", "author_id": "…" } ] }
```

再執行（Git Bash 與 PowerShell 寫法相同）：

```bash
node "$HOME/.claude/hooks/skillshare/elf-guard/elf-approval.cjs" create --plan E-<N> --input <暫存 JSON>
node "$HOME/.claude/hooks/skillshare/elf-guard/elf-approval.cjs" verify --plan E-<N> --input <暫存 JSON>
node "$HOME/.claude/hooks/skillshare/elf-guard/elf-approval.cjs" revoke --plan E-<N> --reason <原因>
```

| 模式 | 做什麼 |
|---|---|
| `create` | 檢查輸入、找出有效核准留言、算 `plan_hash`，在同一目錄寫暫存檔後 rename 成 `E-<N>.yaml`；只寫這一張 Plan 的憑證 |
| `verify` | 只讀不刪。`prose-v2` 憑證在七步雜湊不符時，另比「提及換回單號」的雜湊（見「雜湊與失效」）。結果不通過時附建議動作：`revoke`（核准留言已撤回或不在 Plan 上）、`recreate`（已有更新版號的核准留言）、`stop`（雜湊不符、沒有憑證或憑證損壞） |
| `revoke` | 刪除這張 Plan 的憑證；本來就沒有時也回 exit 0 |

exit code：0＝成功、1＝驗證不通過、2＝參數錯誤。stdout 印稽核摘要（模式、Plan、Spec、`linear_comment_id`、核准者 id、留言時間、審計員、`plan_hash`、結果），AI 把它留言到 Plan；失敗時另印原因與建議動作。

建立器的指令不含核准目錄字串，Guard 規則 1 不會擋。這不是防惡意 AI 的安全邊界，只是比全面開放核准目錄更不容易誤寫或破壞其他 Plan 的憑證。

### 雜湊與失效

`plan_hash` 照下列七步算：

1. CRLF、CR 一律換成 LF。
2. 只處理行首（允許前導空白）的 Markdown checkbox：`- [x]`、`- [X]` 換成 `- [ ]`。``` 圍住的區塊與一般文字裡的 `[x]` 不換。
3. `<issue …>` 連結標籤只保留 `id` 屬性（`<issue id="…" href="…">E-398</issue>` 換成 `<issue id="…">E-398</issue>`），標籤內文與 `id` 不動，全文一律處理。Linear 用 `patch` 勾選步驟時，會把該行連結的 `href` 改成 percent-encoding；被連結的單改標題時 slug 也會變。
4. 只在 Markdown 散文（會渲染成連結的位置）把 Linear issue 自動連結 `[E-<n>](https://linear.app/elf-express/issue/E-<n>/…)`（含 angle 網址 `[E-<n>](<https://…>)`、中文 percent-encoding、slug 差異或沒有 slug）換成與純文字 `E-<n>` 相同的表示；以 URL 解析後，路徑必須正好是 `/elf-express/issue/E-<n>` 或再加單一 slug 段，team、單號要與連結文字相同，且不得含 dot-segment（含 percent-encoded）、多段路徑、query／fragment（`?`、`#`），slug 不得含殼層字元（反引號、`$`、`;`、括號、管線、`<>` 等）或控制字元；圖片語法 `![…]` 與跳脫的 `\[…]` 不算，其他 Markdown 連結不動。fenced code（三個以上反引號或 ~ 的圍欄，關閉 fence 縮排限容器內 0–3 欄）、indented code、inline code、blockquote 內的 code、HTML 註解與 HTML 字面區塊一律不處理。Linear 用 `patch` 勾選步驟時，會把被改到的行裡的純文字 `E-<n>` 自動轉成這種連結（E-567，2026-12-14；E-568，2026-12-14 改為只在散文）。
5. 只在 Markdown 散文中的 Markdown 連結 `[文字](網址)`、`[文字](<網址>)` 的網址，把 percent-encoding 解回原字元（`%E4%B8%AD` 換成 `中`）；fenced／indented／inline code、blockquote 內的 code 與其他 HTML 字面上下文不解碼。保留字元的編碼（`%2F`、`%23` 等）不解；編碼壞掉的網址原樣保留。連結文字不動。Linear 讀回的描述若是一般 Markdown 連結而不是 `<issue>` 標籤，勾選步驟時同樣會把中文網址重新編碼（E-522，2026-12-09）。
6. 去掉結尾所有換行，再補恰好一個 LF。
7. 對 UTF-8 位元組算 SHA-256。

核准後 Plan 描述照這七步正規化，雜湊改變就失效，要重新核准。勾選狀態、換行格式、結尾換行數、`<issue>` 連結的 `href` 寫法、Markdown 散文中的 Linear issue 自動連結與純文字 `E-<n>` 的寫法差異（含 angle 網址、網址 percent-encoding 與 slug）、Markdown 散文一般連結網址的 percent-encoding 寫法不算修改；checkbox 的新增、刪除或文字修改、`<issue>` 連結的 `id` 或內文改變、Linear issue 連結的單號或連結文字改變、Markdown 散文連結換了網址（含 slug）或文字，以及 fenced／indented／inline code、blockquote 內 code 或 HTML 字面上下文內把 `E-<n>` 換成 Linear 連結或插入殼層字元等非換行差異都算修改（第 4、5 步不改 code；第 2、3 步的 checkbox 與 `<issue>` 標籤仍照原規則全文處理）。

第 4 步是 2026-12-14（E-567）加的，第 5 步是 2026-12-09（E-522）加的；E-568（2026-12-14）起兩步都只套用在 Markdown 散文，code 與 HTML 字面上下文不做第 4、5 步（第 1 步換行正規化與第 2、3 步原規則不變）。`create` 一律寫新雜湊，並在憑證寫入 `plan_hash_version: prose-v2`；`verify` 對有版本的憑證只接受依這七步算出的新雜湊，不再試舊演算法，避免新憑證被舊演算法在 code 內網址編碼的差異吸收。沒有 `plan_hash_version` 的舊九欄位憑證仍相容：`verify` 另外接受上一版（沒有第 4 步、第 5 步仍套用全文）與 2026-12-09 前 legacy（同時沒有第 4、5 步）的舊雜湊。舊憑證建立時是純文字 `E-<n>`、後來 Linear 把該行轉成連結，新雜湊會等於當時以純文字算出的舊雜湊，仍會通過；舊憑證建立時描述已含 Linear issue 連結、之後未再改動，目前描述用舊規則也算出原雜湊，同樣通過。舊雜湊不把純文字 `E-<n>` 與自動連結視為相同，legacy 還多看連結網址編碼，所以把 code 內的 `E-<n>` 改成 Linear 連結在舊雜湊下也無法吸收；若核准後 Linear 對一份原本已含 Linear issue 連結的描述再改動另一個純文字 `E-<n>`，新舊雜湊都無法吸收，`verify` 仍會失敗，須由審計員依原核准留言重建憑證。E-567 版本（全文正規化 Linear 連結）的雜湊因為會吸收 code 內的連結改動，不列為相容雜湊。舊九欄位憑證仍帶有舊演算法本身的相容風險；要改用嚴格的散文正規化，由審計員依原核准留言重新 `create` 新版憑證。

#### 「提及換回單號」的第二種雜湊（2026-12-25）

Linear 存檔時，會把被改寫的那一段清單裡散文中的純文字 `E-<n>` 轉成 issue 提及。實作者用 Linear MCP 勾選時，`patch` 以行為單位重寫，Linear 再重新解析，結果 Linear MCP 讀回 `<issue id="…" label="E-<n>" href="…" />`。第 3 步會把它變成只留 `id` 的標籤，和原本的純文字不同，於是 `verify` 失敗。E-556、E-763 各發生一次，用這兩張單的描述把提及換回單號，算出的雜湊等於原憑證。把提及寫回純文字也會再被轉回去（E-556）。Eddie 2026-12-25 在 item 1272 選「兩件都改」：工具多認一種雜湊；寫計畫時，有方框的清單裡的單號寫成 inline code，Linear 就不會轉（`workflow/elf-linear-superspec` 步驟 3）。

- **只有 `plan_hash_version: prose-v2` 的憑證適用**：`verify` 先比上面七步算出的雜湊，不同時才比第二種：先把 Markdown 散文中符合條件的提及換回純文字 `E-<n>`，再照七步算。用第二種通過時，輸出寫「驗證通過（提及換回單號後相符）」。`create` 照舊只寫七步的雜湊與 `prose-v2`，憑證格式不變。沒有 `plan_hash_version` 的舊憑證只用上一段的舊算法，不比第二種。
- **換回的條件**：標籤是 `<issue …/>` 或 `<issue …>E-<n></issue>`；屬性只有 `id`、`label`、`href`，各一次、用雙引號；`id` 不是空的；單號（`label`，或標籤內文）是 `E-<n>`，兩者都有時要相同；`href` 一定要有，而且用第 4 步同一個網址檢查，確認指向 `https://linear.app/elf-express/issue/<同一個單號>`（可帶單一 slug，不得有 query／fragment）。不符合任一條就不換，照第 3 步只留 `id`。fenced／indented／inline code、HTML 字面區塊與 HTML 註解裡的標籤不動。
- **還抓得到的修改**：換成別張單（`label` 與 `href` 跟著變）、`label` 與 `href` 單號不一致、沒有 `href`、改文字、增刪步驟，第二種雜湊照樣不同。
- **已知放寬**（Eddie 在 item 1272 看過這個代價）：只改提及背後的 `id`、畫面上的單號與 `href` 都不變時，第二種雜湊看不出來。Linear MCP 讀回的 `label` 與 `href` 由 Linear 依 `id` 產生，所以只有手改輸入 JSON 才會出現這種情況；上面已寫明建立器不是防惡意 AI 的安全邊界。
- **仍要重建的情況**：核准當下描述裡已經有提及的憑證，之後 Linear 又轉了另一個純文字單號時，兩種雜湊都對不上（第一種多了新標籤，第二種把核准當下的那些標籤也換掉了），`verify` 仍會失敗，要照步驟 4 交審計員核對後重建。
- **新行為只在裝了這版 hooks 的電腦上有**（`skillshare hooks edit elf-guard … --sync -g`，見「安裝與回滾」）。還沒更新的電腦照舊算雜湊，會驗失敗並停下，不會誤放行。Guard 只檢查憑證格式，不算雜湊，所以 Guard 的判斷不變。

### 驗證時點與撤回

Guard 離線讀不到 Linear 或 Multica，所以由 AI 在四個驗證時點各做兩件事：重讀 Plan 留言，確認憑證引用的核准留言還在、符合上面的條件、之後沒有「核准撤回」；取 Linear 或 Multica 上目前的 Plan 描述跑 `verify` 比對雜湊。

1. 建立憑證前
2. 開工前
3. 每個 Task 開始前
4. 每個 Task 完成、準備 commit 或勾選前

Eddie 在 Plan 留言「核准撤回」，或核准留言被刪除時，Guard 無法即時偵測；AI 會在下一個驗證時點偵測到，用 `revoke` 刪除憑證、停止實作、在 Plan 留言。兩次驗證之間有空窗；要立即停止，由 Eddie 在對話中通知該 session。雜湊不符時停下、不開工，不自行用新描述重建憑證。

### 多台機器與舊格式遷移

多台機器各自建立本機憑證，都引用同一則核准留言；每一台都由規格審計在那台機器上建立（`elf-linear-superspec` 步驟 3 第 9 項）。

發佈新版 Guard 前，先列出仍在待辦／進行中／驗證中的 Plan 並留言。只有以下條件全部成立，才能依原核准留言用建立器產生新版憑證：Plan 尚未完成或取消、後續仍可能寫實作檔；找得到原核准留言；原核准留言之後沒有未重新核准的實質 Plan 修改（只有勾選變化可忽略）。無法證明時必須重新送審。已完成、已取消的 Plan 不必遷移。

## permissions.deny 片段

在 `~/.claude/settings.json` 的 `permissions.deny` 加入：

```json
"Edit(~/.claude/superpowers/approvals/**)"
```

`Edit(...)` 規則會涵蓋所有內建的寫檔工具（Write、MultiEdit、NotebookEdit）。`~/` 代表家目錄。已實測：agent 用 Write 寫核准檔時被擋下，錯誤訊息為「File is in a directory that is denied by your permission settings」。建立器以 node 寫檔，不經 Claude Code 的檔案工具，不受這條規則影響。

依團隊規則 34，這項設定由 Eddie 執行或同意；修改前與修改後的內容都要貼到 Linear 單上。

## 安裝與回滾

所有 `skillshare hooks` 指令都要明確指定 `-g`（全域）或 `-p`（專案）；本文件一律用 `-g`。

先預覽 elf-guard 會寫入什麼：

```bash
skillshare hooks add elf-guard --file scripts/elf-guard.hooks.yaml --dry-run --json -g
```

若預覽顯示 `blocked: true`，已實測：skillshare 匯入過的 hook 被其他工具（例如 Orca）在外部改過時，會出現 conflict。可用的處理指令：

```bash
skillshare hooks import --from claude --json -g       # 不帶名稱：列出 ~/.claude 既有 hook 候選
skillshare hooks sync elf-guard --replace -g          # 明確取代 elf-guard 衝突的原生輸出
skillshare hooks remove <name> --keep-files -g        # 停止由 skillshare 管理該筆 entry，native 設定的內容不會被改動
```

這三個指令執行前，依團隊規則 34 由 Eddie 決定。

安裝：

```bash
skillshare hooks add elf-guard --file scripts/elf-guard.hooks.yaml --sync -g
```

安裝後 hook command 形式為 `node "$HOME/.claude/hooks/skillshare/elf-guard/elf-guard.cjs"`（SessionStart 同理）；skillshare 不會替 claude binding 展開 `{files}`。腳本固定裝在 `~/.claude/hooks/skillshare/elf-guard/`，該目錄有 `elf-guard.cjs`、`elf-sessionstart.cjs`、`elf-approval.cjs` 三個檔；若帳號另外設定了 config_dir，路徑會不同（待確認）。

回滾（擇一）：

```bash
skillshare hooks disable elf-guard --sync -g   # 停用 entry
skillshare hooks restore <backup-id> -g        # 還原到指定備份
```

改過 `scripts/elf-guard.cjs`、`scripts/elf-sessionstart.cjs` 或 `scripts/elf-approval.cjs` 後，依序執行：

```bash
node scripts/make-hooks-yaml.cjs                                              # 重新產生 YAML
node scripts/make-hooks-yaml.cjs --check                                      # 兩者不同步時 exit 1
skillshare hooks edit elf-guard --file scripts/elf-guard.hooks.yaml --sync -g # 更新已安裝的 Guard
```

## Muse Code

Muse Code 送給 hook 的工具名稱與欄位跟 Claude Code 不同，`elf-guard.cjs` 直接掛上去會全部放行。`scripts/elf-guard-muse.cjs` 先換成 Guard 認得的格式，判斷仍由 `elf-guard.cjs` 做，所以「判斷順序」與核准憑證都相同。格式以 Muse Code 1.5.5 實測為準：

| Muse 工具 | 讀的欄位 | 當成 |
|---|---|---|
| `bash`、`shell`、`monitor` | `command` | Bash |
| `bash_input` | `chars` | Bash |
| `write_file`、`edit_file` | `path` | Write、Edit |

它是獨立的 entry `elf-guard-muse`（`scripts/elf-guard-muse.hooks.yaml`），只裝在有 Muse 的電腦；安裝或更新 `elf-guard` 不會帶到它。

**只開自己的 repo**（Eddie，2026-12-24）：Muse 只開我們自己的 repo，外來的 repo 改在隔離環境開。Orca 用 `muse --trust-workspace` 啟動，專案裡的 hook 與 MCP 指令不會詢問就執行。

安裝（Mac，在 repo 根目錄執行）：

```bash
skillshare hooks add elf-guard-muse --file scripts/elf-guard-muse.hooks.yaml --dry-run --json -g   # 先預覽
skillshare hooks add elf-guard-muse --file scripts/elf-guard-muse.hooks.yaml --sync -g
```

它只在 `~/.config/muse/settings.json` 加 `hooks` 區塊，腳本放在 `~/.config/muse/hooks/skillshare/elf-guard-muse/`，其他設定不動。Orca 用同一份設定的 `managed_hooks_path` 放自己的 hook，兩者會一起執行，不要改它。

檢查：裝完，以及**每次 Muse 更新後**，都在用完即丟的 repo 重做一次擋下測試。Muse 會自己更新，格式一變 Guard 就可能失效，而且沒有警告。

```bash
d=$(mktemp -d) && git init -q -b e-999999 "$d" && mkdir -p "$d/docs/superpowers/state"
printf 'ticket: E-999998\nphase: impl\nplan: E-999999\n' > "$d/docs/superpowers/state/E-999999.yaml"
cd "$d" && muse --trust-workspace
```

在 Muse 裡請它依序做這四件事：

| 動作 | 應有結果 |
|---|---|
| 用 `write_file` 建立 `src.txt` | 擋下，訊息以「Superpowers 階段 Guard」開頭 |
| 用 `write_file` 建立 `docs/superpowers/ok.md` | 成功 |
| 用 `bash` 執行 `echo superpowers/approvals` | 擋下 |
| 用 `bash` 執行 `git status` | 成功 |

更新與回滾（改過 `elf-guard.cjs`、`elf-sessionstart.cjs` 或 `elf-guard-muse.cjs` 都要更新）：

```bash
skillshare hooks edit elf-guard-muse --file scripts/elf-guard-muse.hooks.yaml --sync -g   # 更新
skillshare hooks disable elf-guard-muse --sync -g                                         # 停用
```

Linux（遠端主機）：指令相同，但那裡沒有裝 Muse，這些步驟**沒有在 Linux 上執行過**。

已知限制：

- hook 自己失敗時，Muse 會放行而且不警告：當掉、逾時、找不到指令、輸出不是 JSON 都一樣。
- `node` 必須在啟動 Muse 的 `PATH` 裡，否則就是上一條的情況。
- 被信任的專案可以用自己的 hook 改寫寫入路徑，Guard 看到的是改寫前的路徑。
- 不涵蓋：用 `bash` 寫實作檔（與 Claude Code 相同）、`add_memory`／`edit_memory` 寫專案記憶、MCP 工具寫檔。

## 測試

```bash
node scripts/elf-guard.test.cjs
node scripts/elf-guard-muse.test.cjs
```
