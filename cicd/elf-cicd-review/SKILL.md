---
name: elf-cicd-review
description: |
  Elf Express PR 自動 AI Code Review 規範（anthropics/claude-code-action v1，SHA 見 elf-stack 3.5）。
  當任務涉及新增或修改 .github/workflows/claude-review.yml、設定 CLAUDE_CODE_OAUTH_TOKEN /
  ANTHROPIC_API_KEY、調整審查 prompt、Dependabot 或 bot PR 審查失敗、AI 審查 job 報
  is_error 卻看不到原因、AI 列出必須處理的問題 `review` 卻是綠燈，或設定 branch protection 要求 AI 審查通過時觸發。
metadata:
  version: 1.3.0
  owner: Elf Express
---

# Elf Express PR AI 審查（elf-cicd-review）

> 每一個由人開的 PR 都由 Claude 自動審查並在 PR 上留言。`review` 的紅綠燈就是審查結論：有「必須處理」的問題、或審查沒有對目前的 head 提交產出結論，就是紅燈（規則 18、20–23）。
> **已決定的例外**：bot（`[bot]` actor，例如 Dependabot）開的 PR 一律跳過 AI 審查——Dependabot 讀不到 repository secrets，審查不可能執行（見規則 5）。
> CI 本體見 **elf-cicd-frontend** / **elf-cicd-backend**；版號見 **elf-cicd-versioning**。

## 1. 何時使用

- 新 repo 啟用 AI 審查
- 修改審查 prompt（新增專案地雷、調整重點）
- AI 審查 job 紅燈、只顯示 `is_error: true`
- Dependabot / bot PR 的審查一直失敗
- 切換計費方式（訂閱 OAuth token ↔ API key）
- AI 列出必須處理的問題，`review` 卻是綠燈；或 `review` 紅燈寫著審查被跳過、沒有結論、SHA 不符

## 2. 固定規則

**檔案與觸發**

1. MUST 放在 `.github/workflows/claude-review.yml`，與 `ci.yml` 分開。為什麼：審查失敗（額度、token 過期）不該讓 CI 結果看不清楚，兩者要各自是一個 check。
2. MUST 觸發 `pull_request: types: [opened, synchronize, reopened, ready_for_review]`。每次 push 到 PR、重新開啟、draft 轉為 ready 都重審。
3. MUST 使用 `anthropics/claude-code-action` v1（SHA 見 elf-stack 3.5）。MUST NOT 改用 `@main`、`@beta` 等浮動分支。為什麼：浮動分支的行為會在沒有 PR 的情況下改變，審查突然壞掉時無從比對。
4. MUST 維持 job id 與 `name: review`。為什麼：branch protection 以這個名稱設 required check。

**Bot PR**

5. MUST 保留 job 條件 `if: ${{ !endsWith(github.actor, '[bot]') }}`。這是團隊**已決定**的明確例外：bot PR 不做 AI 審查，是「每個 PR 都 AI 審查」規則唯一的豁免。
   為什麼：Dependabot 的 PR 依設計讀不到 repository secrets，token 永遠是空的；不跳過的話每個依賴升級 PR 都掛一顆不可能變綠的紅燈。被 skip 的 job 對 required check 而言視同通過，因此 bot PR 合併前 MUST 由人工看過 diff。

**權限與憑證**

6. MUST 設 job 層級 `permissions`，且只能是：`contents: read`、`pull-requests: write`、`id-token: write`。MUST NOT 給 `contents: write`。
   為什麼：審查只需要讀程式碼、寫 PR 留言；給寫入權限等於讓 prompt injection 有機會改 repo。
7. MUST 只傳**一種**憑證：預設 `claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}`（走訂閱）；改走 API 計費時換成 `anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}`。MUST NOT 兩個都傳。
8. MUST NOT 在 prompt 或 workflow 裡直接寫任何金鑰。

**工具白名單**

9. MUST 用 `claude_args: --allowedTools` 限定為以下四項，一字不改：
   ```
   mcp__github_inline_comment__create_inline_comment,Bash(gh pr comment:*),Bash(gh pr diff:*),Bash(gh pr view:*)
   ```
   MUST NOT 加 `Bash(*)`、`Edit`、`Write`、`Bash(git push:*)`。為什麼：審查者只能看與留言，不能改。

**失敗診斷**

10. MUST 保留最後一個 step `Show the result summary when the review fails`：`if: failure() && steps.claude.outcome == 'failure'`（action step 本身失敗）時用 `jq` 只印 `$RUNNER_TEMP/claude-execution-output.json` 裡最後一則 `type: "result"` 訊息的欄位（`subtype`、`is_error`、`num_turns`、`duration_ms`、`result`、`errors`，與 `permission_denials` 的工具名稱），檔案不存在時印 `no output file`。照範本逐字抄。
    為什麼：action 失敗時只回報 `is_error: true` 並吞掉原因；原因只寫在這個檔案，不印出來的話 auth / 額度問題只能用猜的，而 auth / 額度錯誤就出現在最後一則 result 訊息。
    MUST NOT `cat` 整個檔案、MUST NOT 把它上傳成 artifact。為什麼：整個檔案含審查者每一次工具呼叫的結果與讀過的每個檔案內容；公開 repo 的 Actions log 與 artifact 任何人都讀得到（action 的 `docs/security.md` 也這樣警告），私有 repo 也不該讓檔案內容離開 PR。
    MUST NOT 改回只寫 `if: failure()`。為什麼：關卡 step（規則 21）因必須處理而失敗時，`failure()` 也成立，這個 step 會把審查者最後的 `result` 文字印進 log；那是模型全文，紅燈的原因由關卡 step 與 PR 留言說明。

**Prompt 內容**

11. MUST 保留 prompt 的結構：`REPO` / `PR NUMBER` → 各目錄的職責與地雷 → 通用審查面向 → 留言方式。
12. MUST 在 prompt 列出本 repo 的目錄（`apps/`、`server/`、`src-tauri/`、`docker/`、`e2e/`、`.github/`）與「改了會壞在執行期」的約束。
13. MUST 用 `<PROJECT-SPECIFIC PITFALLS>` 那一段寫**本 repo 真的踩過**的坑（3–8 條，取自專案 CLAUDE.md），沒有就刪掉那段。MUST NOT 寫空泛的「注意程式品質」。
14. MUST 要求審查者標出削弱 CI 門檻的變更（調低覆蓋率、`continue-on-error`、`paths:` 過濾、改 required job 名稱、拿掉 `--frozen-lockfile`）。
15. MUST 要求以 `gh pr comment` 留總評、`mcp__github_inline_comment__create_inline_comment`（`confirmed: true`）留逐行意見，且「只留 GitHub 留言，不要把審查內容當訊息回傳」；除了留言，審查者只回傳規則 20 的結構化結論。
16. MUST 在 prompt 要求以繁體中文（台灣）回覆（範本已寫死 `Reply in Traditional Chinese (Taiwan).`），MUST NOT 刪除或改成其他語言。為什麼：與團隊文件一致，PR 留言語言不一致會讓回應與追蹤變困難。

**與 branch protection 的關係**

17. MUST 在 `dev` 的 repo 層 ruleset（或 branch protection）把 `review` 設為 required check。CI 的 `web` / `e2e` / `server` 不再逐一設定：組織 ruleset `elf-require-ci` 統一要求彙總 job `ci`（elf-team-rule E-244）。
    為什麼：開發分支一律經 PR 進 `dev`（elf-team-rule）；`main`、`release` 只快轉、不經 PR，設在那裡永遠用不到。
18. MUST 理解：`review` 綠燈代表「審查者對這個 PR **目前的 head 提交**產出了合格的結論，而且裡面沒有必須處理的問題」；紅燈代表有必須處理的問題，或審查被跳過、沒有產出結論、結論格式不對、結論不是針對目前的 head 提交（規則 21）。綠燈**不代表沒有建議**：PR 作者 MUST 逐條回應 AI 留言（含建議；修正或說明不修的理由）後才合併。MUST NOT 在紅燈時以「審查有跑完」為由合併。
    為什麼：在規則 20–23 之前，job 成功只代表審查跑完，AI 列出必須修的問題時照樣綠燈（Eddie，2026-12-24：「沒有審查通過就不能合併，這是最後一關」）。被 skip 的 job（規則 5 的 bot PR、fork PR）對 required check 仍視同通過，所以那些 PR 照舊 MUST 由人看過 diff。
19. MUST `uses:` 一律釘 40 碼 commit SHA 並在行尾註解版本，SHA 與版本逐字取自 `stack/elf-stack` 3.5 節對照表；MUST NOT 改回 `@vN`、`@stable` 或分支名。為什麼：見 elf-stack 規則 9 與 `stack/elf-stack/references/simplification-evidence.md`。

**審查結論與關卡**

20. MUST 給 action step `id: claude`，並在 `claude_args` 帶範本那一行 `--json-schema`（逐字照抄），要審查者回傳 `head_sha`、`verdict`（`pass` / `changes_requested`）、`blocking`（每一條必須處理的問題一項，`title`、可選 `path`）、`suggestion_count`。結論 MUST 取自 action 的 output `structured_output`；MUST NOT 從 PR 留言文字或 job log 猜結論。
    為什麼：claude-code-action v1.0.252 的 `action.yml` 與 `docs/usage.md`「Structured Outputs」：`claude_args` 帶 `--json-schema` 時，結論經 schema 驗證後放進 output `structured_output`（JSON 字串）；沒有回傳時 action 自己失敗。留言是 PR 作者與任何人都能改、能偽造的文字。
21. MUST 在 action step 之後保留兩個 step，照範本逐字抄：先用 `actions/checkout` 從 `github.event.pull_request.base.sha` 把 `review-gate.cjs` 單獨 checkout 到 `.review-gate/`（`sparse-checkout`、`persist-credentials: false`），再執行 `Fail unless the review passed`。它以環境變數讀 `steps.claude.outputs.conclusion`、`steps.claude.outputs.structured_output`、事件的 head SHA，與用 `gh api` 讀到的 PR 目前 head SHA，下列情況一律失敗並在 log 寫明原因：有必須處理的問題；審查被跳過（`conclusion` 與結論都是空的）；`conclusion` 不是 `success`；沒有結論；結論格式不對（缺欄位、多欄位、`verdict` 與 `blocking` 不一致等）；結論的 `head_sha` 不是這次事件的 head；PR 的 head 已經換了。
    MUST NOT 從 PR 的工作目錄執行關卡程式，MUST NOT 把判定寫成 workflow 裡只有 PR 改得到的 inline 腳本。為什麼：PR 能改到的關卡，PR 就能讓自己通過；`.review-gate/` 的內容只來自 base（已合併的歷史）。
    MUST NOT 在 log 印出任何一條問題的文字，只印固定訊息與數量。為什麼：問題文字是模型輸出、可能被 PR 內容左右；公開 repo 的 log 任何人都讀得到，以 `::` 開頭的一行還會被 Actions 當成指令。內容在 PR 留言裡。
    MUST NOT 為了這兩個 step 放寬 `permissions`（規則 6）：讀 PR 的 head 只需要既有的 `pull-requests` 權限與 `github.token`。
22. MUST 在 prompt 寫明「必須處理」與「建議」怎麼分，並要求每一條留言標出是哪一種（範本那一段照抄，可依本 repo 補充必須處理的例子）：必須處理是「照現在合併會壞、會讓人或 AI 做錯」的問題（正確性、安全、執行期會壞、削弱 CI 門檻或團隊規則、3.2 地雷、改了行為沒有測試）；建議是文字、命名、可選的改善。拿不準時問「照現在合併會不會讓人或另一個 AI 做錯」，會就是必須處理；先前的必須處理在 diff 裡看不到修正就仍是必須處理。MUST 要求總評裡的必須處理清單與 `blocking` 完全一致。
    為什麼：紅綠燈只看 `blocking`；兩種沒有分清楚，紅燈會擋下只是措辭的建議，或把該擋的問題放行。
23. MUST 理解：PR 改到 `.github/workflows/claude-review.yml` 本身時，action 會因 workflow validation 跳過自己（log：`Skipping action due to workflow validation`；`conclusion` 與 `structured_output` 都不設），關卡因此紅燈。這種 PR MUST 由人審查，放行方式見 6. 待確認；MUST NOT 為了讓它變綠而改關卡、把跳過當通過。
    為什麼：v1.0.252 `src/github/token.ts` 在 workflow 檔與預設分支不同時丟出 `WorkflowValidationSkipError`，`src/entrypoints/run.ts` 收到後只設內部的 `skipped_due_to_workflow_validation_mismatch` 就結束；實例是 elf-team-rules PR #228（run 51467569155）。跳過算通過的話，改審查設定的 PR 正好是唯一不受審查的 PR。

## 3. 標準範本

| 檔案 | 範本 | 放到 |
|------|------|------|
| AI 審查 workflow | [`templates/claude-review.yml`](templates/claude-review.yml) | `.github/workflows/claude-review.yml` |
| 審查關卡（規則 21） | [`templates/review-gate.cjs`](templates/review-gate.cjs) | `scripts/review-gate.cjs`（逐字複製；workflow 從 base 讀它，所以要先合進 `dev`，下一個 PR 起才會生效） |

只需要改一處：prompt 裡的 `<PROJECT-SPECIFIC PITFALLS ...>` 那段。其他內容照抄。
新增 workflow 與 `scripts/review-gate.cjs` 的那個 PR 本身拿不到綠燈：workflow 與預設分支不同時 action 會跳過自己（規則 23），base 也還沒有關卡程式。那個 PR 由人審查。

### 3.1 一次性設定（repo 管理員）

1. 產生訂閱 token：本機執行 `claude setup-token`，取得 token。
2. GitHub repo → Settings → Secrets and variables → Actions → New repository secret：`CLAUDE_CODE_OAUTH_TOKEN`。
3. 安裝 Claude GitHub App 到該 repo（`claude` CLI 內 `/install-github-app` 會引導）。
4. Settings → Branches（或 Rulesets）→ `dev` → Require status checks：勾選 `review`，來源只認 GitHub Actions（ruleset 的 `integration_id` 是 `15368`，以 `gh api /apps/github-actions --jq .id` 查得）。為什麼：不限來源時，任何能寫 commit status 的人或工具都能貼一個名為 `review` 的綠燈。先用測試 PR 確認「有必須處理 → 紅燈」與「修好 → 綠燈」都成立再啟用。

### 3.2 地雷段落範例（照這個粒度寫）

```
Known pitfalls in this repo — check every PR against them:
- SqlSugar materialises rows through Activator.CreateInstance, which throws on
  `required` members. Entities must use property defaults instead.
- A new entity must be registered in SqlSugarSetup.Entities or its table is
  never created.
- Never bind the value of an uncontrolled input that an IME composes into.
```

每一條都是「什麼會壞 + 為什麼 + 正確做法」，不是一般建議。

## 4. 檢查清單

- [ ] 檔名 `.github/workflows/claude-review.yml`，觸發 `opened, synchronize, reopened, ready_for_review`
- [ ] `actions/checkout` v5（SHA 見 elf-stack 3.5）
- [ ] `anthropics/claude-code-action` v1（SHA 見 elf-stack 3.5）
- [ ] 有 `if: ${{ !endsWith(github.actor, '[bot]') }}`（bot PR 跳過為已決定例外，由人工看 diff）
- [ ] `permissions` 只有 `contents: read` / `pull-requests: write` / `id-token: write`
- [ ] 只傳一種憑證，且 secret 已在 repo 設定
- [ ] `--allowedTools` 與規則 9 完全相同
- [ ] action step 有 `id: claude`，`claude_args` 有範本那一行 `--json-schema`（規則 20）
- [ ] 有從 `base.sha` checkout 到 `.review-gate/` 的關卡 step，並執行 `Fail unless the review passed`；`scripts/review-gate.cjs` 與範本逐字相同（規則 21）
- [ ] prompt 有「必須處理」與「建議」的分法（規則 22）
- [ ] 有 `if: failure() && steps.claude.outcome == 'failure'` 的 step，只用 `jq` 印 `$RUNNER_TEMP/claude-execution-output.json` 最後一則 result 訊息的欄位，沒有 `cat` 整個檔案、沒有上傳成 artifact（規則 10）
- [ ] prompt 已列出 repo 目錄與本專案地雷（或已刪除佔位段落）
- [ ] `dev` branch protection 已把 `review` 設為 required，來源只認 GitHub Actions
- [ ] 開一個測試 PR，確認 PR 上出現 AI 總評留言與至少能留逐行留言
- [ ] 用測試 PR 確認：放一個必須處理的問題 → `review` 紅燈；修好再推 → 綠燈（兩次都成立才啟用 required）
- [ ] 所有 `uses:` 為 40 碼 SHA＋`# 版本` 註解，且與 elf-stack 3.5 對照表逐字一致

## 5. 常見錯誤

| 症狀 | 原因 | 修正 |
|------|------|------|
| job 紅燈只寫 `is_error: true` | action 吞掉錯誤原因 | 看 `Show the result summary when the review fails` step 印出的 `result` / `errors`（規則 10）；不要改成 `cat` 整個檔案 |
| 失敗時 log 印出整份執行紀錄（工具結果、檔案內容） | 失敗 step 用 `cat` 印整個 `claude-execution-output.json`，或把它上傳成 artifact | 換回範本的 `jq` step（規則 10） |
| 每個 Dependabot PR 審查都紅 | bot PR 讀不到 secrets，token 為空 | 加 `if: ${{ !endsWith(github.actor, '[bot]') }}`（已決定：bot PR 跳過） |
| draft PR 轉 ready、或重新開啟的 PR 沒有被審查 | `types` 只有 `opened, synchronize` | 補上 `reopened`、`ready_for_review`（規則 2） |
| log 出現某個 secret 不存在的 warning | 同時傳了 `claude_code_oauth_token` 與 `anthropic_api_key` | 只留一個 |
| 審查跑完但 PR 上沒有任何留言 | 缺 `pull-requests: write`，或 `--allowedTools` 少了 `gh pr comment` / inline comment 工具 | 補權限與白名單 |
| 審查內容出現在 job log，PR 上看不到 | prompt 沒寫「Only post GitHub comments」 | 保留規則 15 那兩句 |
| 從 fork 開的 PR 審查失敗 | fork PR 的 `pull_request` 事件讀不到 secrets | 團隊一律在本 repo 開分支發 PR，不從 fork |
| 審查意見空泛（「建議加強錯誤處理」） | prompt 沒有本專案的具體地雷 | 依 3.2 補上真實踩過的坑 |
| AI 列出必須修的 bug，`review` 卻是綠燈，合併後上線 | 沒有關卡 step，「job 成功」只代表審查跑完，被誤當「審查通過」 | 加規則 20、21 的 `--json-schema` 與關卡 step；規則 18：綠燈也要逐條回應建議後才合併 |
| `review` 紅燈：審查沒有執行、`conclusion` 與結論都是空的 | PR 改到 `claude-review.yml`，action 因 workflow validation 跳過自己 | 規則 23：由人審查，依 6. 待確認的放行方式處理；不要改關卡讓它變綠 |
| `review` 紅燈：沒有產出結構化結論 | `claude_args` 少了 `--json-schema`，或 action step 沒有 `id: claude` | 照範本補上（規則 20） |
| `review` 紅燈：結論不是針對目前的 head 提交 | 審查途中又推了新提交，或審查者沒有先讀 `headRefOid` | 等新提交的那次審查；prompt 保留讀 `headRefOid` 那一句（規則 22） |
| 關卡失敗時 log 印出審查者最後的整段文字 | 結果摘要 step 只寫 `if: failure()` | 改回 `if: failure() && steps.claude.outcome == 'failure'`（規則 10） |

## 6. 待確認

- 團隊統一用訂閱 `CLAUDE_CODE_OAUTH_TOKEN` 還是 API `ANTHROPIC_API_KEY` 計費，待確認（範本預設 OAuth token，與參考專案相同）。
- draft PR 在轉為 ready 之前是否跳過審查（例如 `if` 加 `!github.event.pull_request.draft`），待確認；目前 draft 也會審。
- 是否要指定審查使用的模型（`claude_args` 加 `--model`），待確認；目前使用 action 預設。
- 組織層級的 Claude GitHub App 已安裝且涵蓋所有 repo（2026-12-24 以 `gh api orgs/elf-express/installations` 查得 `claude`、`repository_selection: all`）；`CLAUDE_CODE_OAUTH_TOKEN` 已是 organization secret、所有 repo 可用（Eddie，2026-12-24）。3.1 第 2、3 步因此是否改寫成「確認」而非「建立／安裝」，待確認。
- 「逐條回應 AI 留言」是否要用 branch protection 的 "Require conversation resolution before merging" 強制，待確認。
- 規則 20–21 的 `--allowedTools` 與 `--json-schema` 並用、`structured_output` 真的帶出結論，只依 v1.0.252 的原始碼與文件判斷，尚未在真實 PR 跑過（2026-12-24）。結論沒有帶出時關卡會以「沒有結論」紅燈，不會誤放行。
- 規則 23 的 PR（改到 `claude-review.yml`）用什麼方式放行，待 Eddie 決定（選項：ruleset 的 bypass 名單、暫時停用 ruleset、關卡改認人工核可）。
- `dev` 設了 required status check 之後，直接推到 `dev` 的提交（例如 elf-team-rule 規則 26 hotfix 合回 `dev`）會不會因為沒有 `review` 結果而被拒，尚未實測；依 GitHub 文件，required status checks 要求提交先在別的分支通過檢查。`main`、`release` 不在這個 ruleset 範圍。
- job `if` 跳過草稿的 repo（例如 elf-team-rules）：草稿 PR 轉為 ready 之後、新的審查 check 建立之前，先前草稿時被 skip 的 `review` 是否會被當成通過、能否趁這段時間合併，尚未實測。
