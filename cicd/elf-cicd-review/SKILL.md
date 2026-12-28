---
name: elf-cicd-review
description: |
  Elf Express PR 自動 AI Code Review 規範（anthropics/claude-code-action v1，SHA 見 elf-stack 3.5）。
  當任務涉及新增或修改 .github/workflows/claude-review.yml、設定 CLAUDE_CODE_OAUTH_TOKEN /
  ANTHROPIC_API_KEY、調整審查 prompt、Dependabot 或 bot PR 審查失敗、AI 審查 job 報
  is_error 卻看不到原因、AI 列出必須處理的問題 `review` 卻是綠燈、`review` 紅燈但 PR 上沒有 AI 留言，或設定 branch protection 要求 AI 審查通過時觸發。
metadata:
  version: 1.5.1
  owner: Elf Express
---

# Elf Express PR AI 審查（elf-cicd-review）

> 每一個由人開的 PR 都由 Claude 自動審查並在 PR 上留言。`review` 的紅綠燈就是審查結論：有「必須處理」的問題、或審查沒有對目前的 head 提交產出結論，就是紅燈（規則 18、20–23）。
> **已決定的例外**：bot（PR 作者是 `[bot]` 或 `Bot` 帳號，例如 Dependabot）**開的** PR 一律跳過 AI 審查——Dependabot 讀不到 repository secrets，審查不可能執行（見規則 5）。人開、由 bot 推送更新的 PR 不在例外內。
> **nginxWebUI 例外**（Eddie 2026-12-29：「不跑，只靠 PR review 審」）：`elf-express/nginxWebUI` 的草稿 PR 不跑自動審查，該 repo 的設定不改（它的 `.github/workflows/claude-code-review.yml` 只在加上 `claude-review` label 時跑，並跳過草稿；2026-12-29 讀該 repo `dev` 分支的這個檔核對：`types: [labeled]`、`if:` 含 `github.event.pull_request.draft == false`），規則 2、24 在那裡不適用；流程上這一步記為「本專案不跑」，見 `elf-linear-superspec` 的 `references/step-5-code-review.md`「nginxWebUI 例外」。
> CI 本體見 **elf-cicd-frontend** / **elf-cicd-backend**；版號見 **elf-cicd-versioning**。

## 1. 何時使用

- 新 repo 啟用 AI 審查
- 修改審查 prompt（新增專案地雷、調整重點）
- AI 審查 job 紅燈、只顯示 `is_error: true`
- Dependabot / bot PR 的審查一直失敗
- 切換計費方式（訂閱 OAuth token ↔ API key）
- AI 列出必須處理的問題，`review` 卻是綠燈；或 `review` 紅燈寫著審查被跳過、沒有結論、SHA 不符
- `review` 有結論，PR 上卻沒有 AI 的總評留言

## 2. 固定規則

**檔案與觸發**

1. MUST 放在 `.github/workflows/claude-review.yml`，與 `ci.yml` 分開。為什麼：審查失敗（額度、token 過期）不該讓 CI 結果看不清楚，兩者要各自是一個 check。
2. MUST 觸發 `pull_request: types: [opened, synchronize, reopened]`（GitHub 預設的三種），job `if` MUST NOT 跳過草稿；MUST NOT 加 `ready_for_review`。草稿每次 push 都審，修到綠燈再轉正式；轉正式不換提交，不再審一次，之後再推的提交照常審。為什麼：作者在草稿時就要拿到審查結論；轉正式時再審同一個提交只是重複花額度。跳過草稿的 job 會在同一個提交上留下一筆 skipped 的 `review`，合併時 checks 不是全綠；GitHub 文件「About status checks」（`docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks`）寫「A job that is skipped will report its status as "Success". It will not prevent a pull request from merging, even if it is a required check.」，所以那一筆對 required check 算通過。實例：elf-team-tools PR #102 的 head 上有 run 52053659659（skipped）和 52053660279（success）。草稿建立的 PR 在新觸發下 head 上只有一筆 `review`，是依 GitHub 文件（預設只有 `opened`、`synchronize`、`reopened` 會觸發）推論，合併後第一個草稿建立的 PR 實測確認。
3. MUST 使用 `anthropics/claude-code-action` v1（SHA 見 elf-stack 3.5）。MUST NOT 改用 `@main`、`@beta` 等浮動分支。為什麼：浮動分支的行為會在沒有 PR 的情況下改變，審查突然壞掉時無從比對。
4. MUST 維持 job id 與 `name: review`。為什麼：branch protection 以這個名稱設 required check。

**Bot PR**

5. MUST 保留 job 條件 `if: ${{ !endsWith(github.event.pull_request.user.login, '[bot]') && github.event.pull_request.user.type != 'Bot' }}`（照範本）。這是團隊**已決定**的明確例外：bot **開的** PR 不做 AI 審查，是「每個 PR 都 AI 審查」規則的豁免；此外只有開頭的 nginxWebUI 草稿 PR 例外。
   為什麼：Dependabot 的 PR 依設計讀不到 repository secrets，token 永遠是空的；不跳過的話每個依賴升級 PR 都掛一顆不可能變綠的紅燈。被 skip 的 job 對 required check 而言視同通過，因此 bot PR 合併前 MUST 由人工看過 diff。
   MUST 依 PR 作者（`github.event.pull_request.user`）判斷，MUST NOT 改回 `github.actor`。為什麼：`github.actor` 是觸發這次事件的人；人開的 PR 由 GitHub App 或 bot 推送更新時 actor 是 bot，整個 job 會被略過而算通過，等於讓推送者替自己放行。依作者判斷時這種 PR 照樣執行，而 claude-code-action v1.0.252 的 `checkHumanActor`（`src/github/validation/actor.ts`，agent mode 必跑）對非人類 actor 丟錯，action 失敗、關卡紅燈；範本不設 `allowed_bots`，MUST NOT 為了讓它變綠而加。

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

10. MUST 由關卡 step `Fail unless the review passed`（規則 21）兼做失敗診斷：它以 `if: ${{ !cancelled() && steps.gate-src.outcome == 'success' }}` 在 action step 失敗後也執行（但只在規則 21 的 base checkout 成功之後），讀 `$RUNNER_TEMP/claude-execution-output.json`，每次只印一行固定欄位：`file`（`missing` / `present` / `unreadable`）、訊息數、`subtype`（只認 SDK 已知的值，其他印 `unknown`）、`is_error`、`num_turns`、`errors` 的**數量**、`permission_denials` 的**數量**、`category`（`auth` / `quota` / `max-turns` / `other` / `none`：程式比對 `result` 與 `errors` 的文字後只印類別），與規則 25 的 `comment`（`present` / `absent` / `unknown`）。照範本逐字抄。
    為什麼：action 失敗時只回報 `is_error: true` 並吞掉原因；原因只寫在這個檔案。auth / 額度錯誤出現在最後一則 result 訊息，以固定類別印出就看得出是 token 還是額度問題，不必印文字。
    MUST NOT 印 `result`、`errors`、`permission_denials` 的內容或任何一則訊息的文字；MUST NOT 另寫 step 用 `jq`、`cat` 印這個檔案，MUST NOT 把它上傳成 artifact。為什麼：`result` 是審查者最後的整段回覆，`errors` 可能夾帶訊息內容，整個檔案含審查者每一次工具呼叫的結果與讀過的每個檔案內容；公開 repo 的 Actions log 與 artifact 任何人都讀得到（action 的 `docs/security.md` 也這樣警告），私有 repo 也不該讓檔案內容離開 PR。1.3.0 之前的 `Show the result summary when the review fails` step 會印 `result` 與 `errors`，因此已移除，MUST NOT 加回。
    MUST 讓 action 的 `show_full_output` 與 `display_report` 保持 `"false"`（範本寫明）。為什麼：v1.0.252 `action.yml` 說明這兩項設為 true 時分別把所有 Claude 訊息印進 log、把 Claude 寫的內容放進 Step Summary。

**Prompt 內容**

11. MUST 保留 prompt 的結構：`REPO` / `PR NUMBER` → 各目錄的職責與地雷 → 通用審查面向 → 留言方式。
12. MUST 在 prompt 列出本 repo 的目錄（`apps/`、`server/`、`src-tauri/`、`docker/`、`e2e/`、`.github/`）與「改了會壞在執行期」的約束。
13. MUST 用 `<PROJECT-SPECIFIC PITFALLS>` 那一段寫**本 repo 真的踩過**的坑（3–8 條，取自專案 CLAUDE.md），沒有就刪掉那段。MUST NOT 寫空泛的「注意程式品質」。
14. MUST 要求審查者標出削弱 CI 門檻的變更（調低覆蓋率、`continue-on-error`、`paths:` 過濾、改 required job 名稱、拿掉 `--frozen-lockfile`）。
15. MUST 要求以 `gh pr comment <PR 編號> --repo <owner/repo>` 留總評、`mcp__github_inline_comment__create_inline_comment`（`confirmed: true`）留逐行意見，且「只留 GitHub 留言，不要把審查內容當訊息回傳」；除了留言，審查者只回傳規則 20 的結構化結論。
    prompt 裡每一個 `gh pr view` / `gh pr diff` / `gh pr comment`（查 head SHA、讀留言、看 diff、留言、`--edit-last`）MUST 寫明 `${{ github.event.pull_request.number }}` 與 `--repo ${{ github.repository }}`。為什麼：工作目錄是 base 提交或 detached HEAD 時，不帶編號的 `gh pr` 依目前分支找 PR，可能找不到或找錯 PR，`head_sha` 就會對不上或對到別的 PR。這些指令都還在規則 9 的 `--allowedTools` 前綴內，MUST NOT 為此放寬白名單。
    MUST 保留範本 prompt 的「Posting the review」那一段（逐字照抄），它要求：先讀既有留言；**先**發出總評、看到指令印出留言網址才交結構化結論；第一次審查（這個 PR 還沒有自己的總評）用 `gh pr comment <編號> --repo <repo> --body "…"`，MUST NOT 加 `--edit-last`；重審才用 `--edit-last`，它回「no comments found for current user」時改成不加 `--edit-last` 發新的；總評本文 MUST NOT 有以 `#` 開頭的行（標題改用粗體），本文直接放在 `--body "…"`，不包 `$( )`、管線、heredoc 或暫存檔，反引號寫成 `` \` ``；指令被拒或失敗時依訊息改寫再試，試三次仍失敗才照樣交結論，由規則 25 在 log 寫明沒有留言。
    為什麼：elf-team-rules PR #242 的紅燈 run 51508487447（2026-12-24）有結論（必須處理 1 條）、`permission_denials=1`，PR 上卻沒有任何 Claude 留言。以同一版 Claude Code（2.1.302）、同一份 prompt、`--allowedTools` 與 `--json-schema` 在本機重跑 3 次（假的 `gh` 只記錄、不送出），3 次中 2 次的第一次留言被拒，原文是 `Newline followed by # inside a quoted argument can hide arguments from path validation`：`--body` 的多行本文裡換行後接 `## 標題` 就會被 Claude Code 擋下，即使 `Bash(gh pr comment:*)` 在白名單內。那 2 次審查者自己改成沒有 `#` 行的本文再試而成功；第 3 次本文沒有 `#` 行，沒有被拒，但先用了 `--edit-last`，因沒有舊留言而失敗，改用不加 `--edit-last` 才發出。被拒的指令在 CI 上看不到（規則 10 只印數量），所以「CI 被拒的就是這一種，而且被拒後沒有再試就交了結論」是依次數、回合數與本機重現推斷的。
16. MUST 在 prompt 要求以繁體中文（台灣）回覆（範本已寫死 `Reply in Traditional Chinese (Taiwan).`），MUST NOT 刪除或改成其他語言。為什麼：與團隊文件一致，PR 留言語言不一致會讓回應與追蹤變困難。

**與 branch protection 的關係**

17. MUST 在 `dev` 的 repo 層 ruleset（或 branch protection）把 `review` 設為 required check。CI 的 `web` / `e2e` / `server` 不再逐一設定：組織 ruleset `elf-require-ci` 統一要求彙總 job `ci`（elf-team-rule E-244）。
    為什麼：開發分支一律經 PR 進 `dev`（elf-team-rule）；`main`、`release` 只快轉、不經 PR，設在那裡永遠用不到。
18. MUST 理解：`review` 綠燈代表「審查者對這個 PR **目前的 head 提交**產出了合格的結論，而且裡面沒有必須處理的問題」；紅燈代表有必須處理的問題，或審查被跳過、沒有產出結論、結論格式不對、結論不是針對目前的 head 提交（規則 21）。綠燈**不代表沒有建議**：PR 作者 MUST 逐條回應 AI 留言（含建議；修正或說明不修的理由）後才合併。這條只管自動審查的留言；PR review 提的 minor 也在原 PR 修好（Eddie 2026-12-28），兩條不衝突。MUST NOT 在紅燈時以「審查有跑完」為由合併。
    為什麼：在規則 20–23 之前，job 成功只代表審查跑完，AI 列出必須修的問題時照樣綠燈（Eddie，2026-12-24：「沒有審查通過就不能合併，這是最後一關」）。被 skip 的 job（規則 5 的 bot PR、fork PR）對 required check 仍視同通過，所以那些 PR 照舊 MUST 由人看過 diff。
19. MUST `uses:` 一律釘 40 碼 commit SHA 並在行尾註解版本，SHA 與版本逐字取自 `stack/elf-stack` 3.5 節對照表；MUST NOT 改回 `@vN`、`@stable` 或分支名。為什麼：見 elf-stack 規則 9 與 `stack/elf-stack/references/simplification-evidence.md`。

**審查結論與關卡**

20. MUST 給 action step `id: claude`，並在 `claude_args` 帶範本那一行 `--json-schema`（逐字照抄），要審查者回傳 `head_sha`、`verdict`（`pass` / `changes_requested`）、`blocking`（每一條必須處理的問題一項，`title`、可選 `path`）、`suggestion_count`。結論 MUST 由關卡程式從這次執行的結果檔讀出（規則 21）；MUST NOT 從 PR 留言文字或 job log 猜結論，MUST NOT 把 output `structured_output` 放進任何 step 的 `env`、`run` 或 `with`。
    為什麼：claude-code-action v1.0.252 的 `action.yml` 與 `docs/usage.md`「Structured Outputs」：`claude_args` 帶 `--json-schema` 時，結論經 schema 驗證後放進最後一則 result 訊息的 `structured_output`，也設成 output `structured_output`；沒有回傳時 action 自己失敗（`base-action/src/run-claude-sdk.ts`）。但 Actions runner 執行 step 前會在 log 列出這個 step 的 env 值，output 一放進 env，`blocking` 的 `title`、`path` 就進了公開 log；結果檔只在 runner 上，不會被印出。留言是 PR 作者與任何人都能改、能偽造的文字。
21. MUST 在 action step 之後保留三個 step，照範本逐字抄：先用 `actions/checkout`（`id: gate-src`，`if: ${{ !cancelled() }}`）從 `github.event.pull_request.base.sha` 把 `review-gate.cjs` 單獨 checkout 到 `.review-gate/`（`sparse-checkout`、`persist-credentials: false`），再執行 `Fail unless the review passed`，條件是 `if: ${{ !cancelled() && steps.gate-src.outcome == 'success' }}`：action 失敗後也跑，但 base 沒有成功取回時 MUST NOT 啟動 Node。它啟動 Node 之前先確認 `git -C .review-gate rev-parse HEAD` 等於 base SHA，不符就失敗。最後一個 step `Fail when the gate could not be fetched from the base commit`（`if: ${{ !cancelled() && steps.gate-src.outcome != 'success' }}`）在 checkout 失敗或被略過時直接失敗，job 不會是綠燈。
    為什麼要等 checkout 成功：checkout 失敗或被略過時，`.review-gate/` 留著的是原本就在工作目錄裡的東西；範本的工作目錄是 PR，PR 可以事先放一個 `.review-gate/` 路徑，帶著 `GH_TOKEN` 跑到的就是 PR 的程式。checkout 成功時不會混到 PR 的檔案：actions/checkout v5.1.0 `src/git-directory-helper.ts` 對沒有自己 `.git` 的既有資料夾會先刪光內容，而 git 不允許提交名為 `.git` 的路徑；HEAD 比對再多擋一層。
    它的環境變數只有不是模型文字的值：`steps.claude.outcome`、`steps.claude.outputs.conclusion`、`steps.claude.outputs.session_id`、事件的 head SHA、base SHA，用 `gh api` 讀到的 PR 目前 head SHA，與規則 25 的 `REVIEW_COMMENT`（只有 `present` / `absent` / `unknown`）；結論則由程式直接讀 `$RUNNER_TEMP/claude-execution-output.json`（v1.0.252 `base-action/src/execution-file.ts`：這次執行所有 SDK 訊息的 JSON 陣列），並以 `system`/`init` 與 `result` 訊息的 `session_id` 等於 action 回報的 `session_id` 確認是這次執行的結果。下列情況一律失敗並在 log 寫明原因：action step 不是成功；有必須處理的問題；審查被跳過（`conclusion` 是空的、也沒有結果檔）；`conclusion` 不是 `success`；缺結果檔；結果檔不是這次執行的（`session_id` 不符、缺 init 或 result）；result 不是成功；沒有結論；結論格式不對（缺欄位、多欄位、`verdict` 與 `blocking` 不一致等）；結論的 `head_sha` 不是這次事件的 head；PR 的 head 已經換了。
    MUST NOT 從 PR 的工作目錄執行關卡程式，MUST NOT 把判定寫成 workflow 裡只有 PR 改得到的 inline 腳本。為什麼：PR 能改到的關卡，PR 就能讓自己通過；`.review-gate/` 的內容只來自 base（已合併的歷史）。
    MUST NOT 讓關卡程式印出任何一條問題的文字或結果檔裡的任何文字，只印固定訊息、規則 10 的固定欄位與數量。為什麼：問題文字是模型輸出、可能被 PR 內容左右；公開 repo 的 log 任何人都讀得到，以 `::` 開頭的一行還會被 Actions 當成指令。內容在 PR 留言裡。
    要知道 log 仍會有的模型文字：以 debug logging 重跑（re-run with debug logging，或設 `ACTIONS_STEP_DEBUG`）時，action 的 `parse-sdk-options.ts` 在環境變數 `ACTIONS_STEP_DEBUG` 為 `true` 時改成印出所有訊息，runner 的 debug 訊息也可能列出運算式與 output 的值；debug 模式實際會印出多少尚未查證。有 write 權限的人就能這樣重跑，這個 repo 關不掉。action 失敗時它自己以 `core.error` 印出 result 的 `errors`（`Execution failed: …`）。這兩條不屬於關卡程式，但公開 repo MUST NOT 以 debug logging 重跑審查 job。
    MUST NOT 為了這三個 step 與規則 25 的留言查核放寬 `permissions`（規則 6）：讀 PR 的 head 與留言只需要既有的 `pull-requests` 權限與 `github.token`。
22. MUST 在 prompt 寫明「必須處理」與「建議」怎麼分，並要求每一條留言標出是哪一種（範本那一段照抄，可依本 repo 補充必須處理的例子）：必須處理是「照現在合併會壞、會讓人或 AI 做錯」的問題（正確性、安全、執行期會壞、削弱 CI 門檻或團隊規則、3.2 地雷、改了行為沒有測試）；建議是文字、命名、可選的改善。拿不準時問「照現在合併會不會讓人或另一個 AI 做錯」，會就是必須處理；先前的必須處理在 diff 裡看不到修正就仍是必須處理。MUST 要求總評裡的必須處理清單與 `blocking` 完全一致。
    為什麼：紅綠燈只看 `blocking`；兩種沒有分清楚，紅燈會擋下只是措辭的建議，或把該擋的問題放行。
23. MUST 理解：PR 改到 `.github/workflows/claude-review.yml` 本身時，action 會因 workflow validation 跳過自己（log：`Skipping action due to workflow validation`；`conclusion`、`session_id`、`structured_output` 都不設，也沒有結果檔），關卡因此紅燈。`pull_request` 事件執行的是 PR 裡的 workflow 檔，所以這種 PR 也可能把關卡 step 拿掉而變綠；不論紅綠都不能當成審查通過。這種 PR MUST 由人審查；MUST NOT 為了讓它變綠而改關卡、把跳過當通過。
    elf-team-rules 的放行方式（Eddie，2026-12-24：「每次先問我，我同意後由統籌暫時關掉這一關、合併，再立刻打開」），只適用改到 `.github/workflows/claude-review.yml`、Claude 因此審不了的 PR：
    1. 統籌先人工審過這個 PR。
    2. 每一個 PR 都各自問 Eddie；一次同意只適用那一個 PR 當時的 head 提交，提交變了 MUST 重新問。
    3. Eddie 同意後，統籌暫時停用 `dev` 的必要檢查，合併那一個 PR，再立刻恢復，並讀回設定確認已經恢復；合併失敗時也 MUST 先恢復再處理。只能停用單獨承載 `review` 的那個 repo ruleset `dev-require-review`（`enforcement` 改成 `disabled`，恢復成 `active`）；MUST NOT 動其他 ruleset，例如組織的 `elf-protect-branches`（擋刪除與 force push）。
    4. 在 PR 留言記下 Eddie 的同意、停用與恢復的時間。
    MUST NOT 設 bypass 名單；沒有 Eddie 的同意 MUST NOT 停用；其他紅燈的 PR 不適用這個做法，MUST 修到變綠。其他 repo 採用前由各自的負責人決定放行方式。
    為什麼：v1.0.252 `src/github/token.ts` 在 workflow 檔與預設分支不同時丟出 `WorkflowValidationSkipError`，`src/entrypoints/run.ts` 收到後只設內部的 `skipped_due_to_workflow_validation_mismatch` 就結束；實例是 elf-team-rules PR #228（run 51467569155）。跳過算通過的話，改審查設定的 PR 正好是唯一不受審查的 PR。

**轉正式與 fork**

24. 草稿轉正式前 MUST 等目前 head 提交的 `review` 跑完：普通 PR 必須是綠燈；改到 `.github/workflows/claude-review.yml` 的 PR 一定是紅燈，照規則 23 處理。轉正式不會再跑 `review`（規則 2），所以合併時看的就是這一次。
    job `if` 跳過 fork PR 的 repo，fork PR 同樣是被 skip 而算通過，MUST 照規則 5 由人看過 diff 再合併。`head.repo` 是空的（fork 已刪）時條件為 false，也是跳過。

**留言查核**

25. MUST 保留範本的留言查核，照範本逐字抄：action step 之前的 `Record the review comments before the review` 用 `gh api` 列出 `claude[bot]` 在這個 PR 的總評留言，只取 `id` 與 `updated_at` 寫進 `$RUNNER_TEMP/review-comments-before.txt`；判定 step 在啟動 Node 之前再列一次，有新的 `id` 或 `updated_at` 變了（`--edit-last` 更新）就是 `present`，沒有就是 `absent`，任何一次查詢失敗就是 `unknown`，只把這個字以 `REVIEW_COMMENT` 交給關卡程式。關卡程式依它寫結果行：紅燈且 `present` 寫「內容見 PR 留言」；紅燈且 `absent` 寫「審查沒有留下留言，請重跑審查」；`unknown` 寫「無法確認審查有沒有留下留言（查詢失敗）」。綠燈而 `absent` 或 `unknown` 時維持綠燈，另印一行 `::warning`。
    MUST NOT 讓留言有無改變紅綠燈：紅綠燈只看規則 20 的結論，查詢失敗 MUST NOT 讓它變綠或變紅。MUST NOT 印出或交給關卡程式任何留言內容，查詢結果只寫進 `$RUNNER_TEMP` 的檔案。MUST NOT 改用 run 的開始時間比對：job 的 `permissions` 沒有 `actions: read`，查不到 run 的開始時間，也不該為此放寬（規則 6）；比對前後兩份清單不依賴任何時鐘。
    MUST 保留 workflow 最上層的 `concurrency`（照範本）：`group: claude-review-${{ github.event.pull_request.number }}`、`cancel-in-progress: true`。MUST NOT 拿掉、改成固定組名（所有 PR 會互相取消）、改成依提交分組，或把 `cancel-in-progress` 改成 `false`。判定 step 的 PR head 查詢（`LIVE_HEAD_SHA`）MUST 放在留言比對之後、啟動 Node 之前。
    為什麼要一次只跑一輪：留言查核比對的是「這一輪開始前」與「判定前」的留言清單，同一個 PR 的兩輪同時跑時，新的一輪列完清單後，舊的一輪才發出或更新總評；新的一輪自己沒留言成功又有必須處理時，前後清單仍然不同，會判成 `present`，紅燈就指向舊一輪的留言。這是統籌的靜態時序分析（2026-12-24），沒有在 CI 上重現。GitHub 官方文件（「Control the concurrency of workflows and jobs」，`docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency`）寫明同一組「at most one running job or workflow … at any time」，`cancel-in-progress: true` 會在新的一輪開始時取消正在跑的那一輪；文件沒有寫新的一輪是否等被取消的那一輪完全停止才開始，所以被取消的那一輪在停止前仍可能發出留言，這個時間窗尚未查證。PR head 最後才查，是為了縮短讀到舊值的時間。
    為什麼：PR #242 那次紅燈寫著「內容見 PR 留言」，PR 上卻什麼都沒有（規則 15）。作者看到紅燈卻找不到必須處理的是哪一條；結果行要說實話，作者才知道該重跑審查。留言是 PR 上任何人都能寫的文字，只拿來判斷有沒有，不拿來判斷結論。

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

- [ ] 檔名 `.github/workflows/claude-review.yml`，觸發 `opened, synchronize, reopened`，job `if` 沒有跳過草稿（規則 2）
- [ ] `actions/checkout` v5（SHA 見 elf-stack 3.5）
- [ ] `anthropics/claude-code-action` v1（SHA 見 elf-stack 3.5）
- [ ] job `if` 依 PR 作者（`github.event.pull_request.user`）跳過 bot 開的 PR，沒有用 `github.actor`（規則 5；bot PR 由人工看 diff）
- [ ] `permissions` 只有 `contents: read` / `pull-requests: write` / `id-token: write`
- [ ] 只傳一種憑證，且 secret 已在 repo 設定
- [ ] `--allowedTools` 與規則 9 完全相同
- [ ] action step 有 `id: claude`，`claude_args` 有範本那一行 `--json-schema`（規則 20）
- [ ] 有從 `base.sha` checkout 到 `.review-gate/` 的關卡 step，並執行 `Fail unless the review passed`；`scripts/review-gate.cjs` 與範本逐字相同（規則 21）
- [ ] prompt 有「必須處理」與「建議」的分法（規則 22）
- [ ] 沒有任何 step 的 `env`、`run`、`with` 帶 `steps.claude.outputs.structured_output`；沒有 step 用 `jq` / `cat` 印結果檔、沒有上傳成 artifact；`show_full_output`、`display_report` 是 `"false"`（規則 10、20）
- [ ] prompt 的每個 `gh pr` 指令都帶 PR 編號與 `--repo`（規則 15）
- [ ] prompt 有「Posting the review」那一段：先留言再交結論、第一次不用 `--edit-last`、本文沒有以 `#` 開頭的行（規則 15）
- [ ] 有 `Record the review comments before the review` step，判定 step 在 Node 之前算出 `REVIEW_COMMENT`，再查 `LIVE_HEAD_SHA`（規則 25）
- [ ] workflow 最上層有 `concurrency`：以 PR 編號分組、`cancel-in-progress: true`（規則 25）
- [ ] prompt 已列出 repo 目錄與本專案地雷（或已刪除佔位段落）
- [ ] `dev` branch protection 已把 `review` 設為 required，來源只認 GitHub Actions
- [ ] 開一個測試 PR，確認 PR 上出現 AI 總評留言與至少能留逐行留言
- [ ] 用測試 PR 確認：放一個必須處理的問題 → `review` 紅燈；修好再推 → 綠燈（兩次都成立才啟用 required）
- [ ] 那個必須處理的問題帶一個辨識字串；下載完整的 job log（`gh run view <run-id> --log`）搜尋它，必須是 0 筆
- [ ] 所有 `uses:` 為 40 碼 SHA＋`# 版本` 註解，且與 elf-stack 3.5 對照表逐字一致

## 5. 常見錯誤

| 症狀 | 原因 | 修正 |
|------|------|------|
| job 紅燈只寫 `is_error: true` | action 吞掉錯誤原因 | 看關卡 step 印的 `診斷：` 那一行的 `category`（`auth` / `quota` …）與 `subtype`（規則 10）；不要另寫 step 印 `result` / `errors` 或 `cat` 整個檔案 |
| 失敗時 log 印出整份執行紀錄（工具結果、檔案內容）或審查者最後的整段回覆 | 失敗 step 用 `cat` / `jq` 印 `claude-execution-output.json` 的內容（含 1.3.0 前的 `result` / `errors`），或把它上傳成 artifact | 刪掉那個 step，只留關卡 step 的固定欄位（規則 10） |
| log 的 step 標頭列出 `REVIEW_JSON` 之類的 env，裡面有問題的標題 | 把 `steps.claude.outputs.structured_output` 放進 step 的 `env` | 改由關卡程式讀結果檔（規則 20、21） |
| 每個 Dependabot PR 審查都紅 | bot PR 讀不到 secrets，token 為空 | 照範本的 job `if` 依 PR 作者跳過 bot 開的 PR（已決定：bot PR 跳過，規則 5） |
| 人開的 PR 被 bot 或 App 推了一個提交，`review` 被略過 | job `if` 用 `github.actor` 判斷 | 改依 `github.event.pull_request.user`（規則 5）；這種事件 action 會拒絕非人類 actor 而紅燈，由人再推一次或由人審 |
| 重新開啟的 PR 沒有被審查 | `types` 只有 `opened, synchronize` | 補上 `reopened`（規則 2） |
| 草稿轉正式後同一個提交又審一次，或合併時 checks 多一筆 skipped 的 `review` | `types` 有 `ready_for_review`，或 job `if` 跳過草稿 | 照規則 2 拿掉 |
| log 出現某個 secret 不存在的 warning | 同時傳了 `claude_code_oauth_token` 與 `anthropic_api_key` | 只留一個 |
| 審查跑完但 PR 上沒有任何留言 | 缺 `pull-requests: write`，或 `--allowedTools` 少了 `gh pr comment` / inline comment 工具 | 補權限與白名單 |
| 審查跑完、`診斷：` 那一行 `permission_denials` 大於 0，PR 上沒有總評；結果行寫「審查沒有留下留言」 | 總評本文有以 `#` 開頭的行，被 Claude Code 以「Newline followed by # inside a quoted argument」拒絕，審查者沒有再試；或第一次審查就用 `--edit-last` 而失敗 | 確認 prompt 有規則 15 的「Posting the review」那一段，重跑審查；MUST NOT 為此放寬 `--allowedTools` |
| 審查內容出現在 job log，PR 上看不到 | prompt 沒寫「Only post GitHub comments」 | 保留規則 15 那兩句 |
| 從 fork 開的 PR 審查失敗 | fork PR 的 `pull_request` 事件讀不到 secrets | 團隊一律在本 repo 開分支發 PR，不從 fork |
| 審查意見空泛（「建議加強錯誤處理」） | prompt 沒有本專案的具體地雷 | 依 3.2 補上真實踩過的坑 |
| AI 列出必須修的 bug，`review` 卻是綠燈，合併後上線 | 沒有關卡 step，「job 成功」只代表審查跑完，被誤當「審查通過」 | 加規則 20、21 的 `--json-schema` 與關卡 step；規則 18：綠燈也要逐條回應建議後才合併 |
| `review` 紅燈：審查沒有執行、`conclusion` 與結論都是空的 | PR 改到 `claude-review.yml`，action 因 workflow validation 跳過自己 | 規則 23：由人審查，照規則 23 的放行步驟處理；不要改關卡讓它變綠 |
| `review` 紅燈：沒有產出結構化結論 | `claude_args` 少了 `--json-schema`，或 action step 沒有 `id: claude` | 照範本補上（規則 20） |
| `review` 紅燈：結論不是針對目前的 head 提交 | 審查途中又推了新提交，或審查者沒有先讀 `headRefOid`，或 `gh pr view` 沒帶 PR 編號而讀到別的 PR | 等新提交的那次審查；prompt 保留帶 PR 編號與 `--repo` 讀 `headRefOid` 那一句（規則 15、22） |
| `review` 紅燈：結果檔不是這次執行的 | 結果檔的 `session_id` 與 action 回報的不同 | 重跑那次審查；不要改關卡跳過這項比對（規則 21） |
| 草稿還沒審完就轉正式、合併 | 沒等目前 head 的 `review` 跑完 | 等那一次跑完：普通 PR 要綠燈，改到 `claude-review.yml` 的 PR 照規則 23（規則 24） |
| 判定 step 在 base 沒取回時照樣跑，或 job 在那時變綠 | 判定 step 只寫 `!cancelled()`，沒有看 `steps.gate-src.outcome`，或少了最後那個失敗 step | 照範本補 `id: gate-src`、判定 step 的條件與最後的失敗 step（規則 21） |

## 6. 待確認

- 團隊統一用訂閱 `CLAUDE_CODE_OAUTH_TOKEN` 還是 API `ANTHROPIC_API_KEY` 計費，待確認（範本預設 OAuth token，與參考專案相同）。
- 是否要指定審查使用的模型（`claude_args` 加 `--model`），待確認；目前使用 action 預設。
- 組織層級的 Claude GitHub App 已安裝且涵蓋所有 repo（2026-12-24 以 `gh api orgs/elf-express/installations` 查得 `claude`、`repository_selection: all`）；`CLAUDE_CODE_OAUTH_TOKEN` 已是 organization secret、所有 repo 可用（Eddie，2026-12-24）。3.1 第 2、3 步因此是否改寫成「確認」而非「建立／安裝」，待確認。
- 「逐條回應 AI 留言」是否要用 branch protection 的 "Require conversation resolution before merging" 強制，待確認。
- 規則 20–21 的 `--allowedTools` 與 `--json-schema` 並用、結果檔的 result 訊息帶出 `structured_output` 與 `session_id`：已在 elf-team-rules PR #242 跑過一次紅燈（run 51508487447，必須處理 1 條）與一次綠燈（run 51509118854），兩次都由關卡讀出結論（2026-12-24）。其他 repo 尚未跑過。
- 規則 25 用 `github.token`（`pull-requests: write`）列 PR 的總評留言：已在 CI 上跑過，elf-team-rules 的五次 run 診斷行都是 `comment=present`（PR #242 run 51514235570、51514710062、51515823842、51516066866，PR #245 run 51514247772，2026-12-24）。`absent` 與 `unknown` 只有單元測試，尚未在 CI 上出現。查詢失敗時結果行寫「無法確認」，不會改變紅綠燈。
- 規則 25 的 `concurrency`：被取消的那一輪在完全停止前會不會和新的一輪重疊、期間發出的留言會不會被新的一輪算成自己的，GitHub 文件沒有寫，尚未在 CI 上查證。
- 規則 25 以留言者 `claude[bot]` 判斷：elf-team-rules 的 Claude GitHub App 留言者是 `claude[bot]`（PR #242 的 `issues/242/comments` 查得，2026-12-24）。改用其他 GitHub App 或 token 的 repo 留言者不同，會一律算 `absent`，待確認是否要可設定。
- 規則 15 的「Posting the review」：本機以 Claude Code 2.1.302 重跑過，第一次審查 3 次都第一次就發出總評；重審（PR 上已有一則舊總評）2 次都用 `--edit-last` 更新、沒有另發新的，並寫明舊的必須處理已解決（2026-12-24，紀錄在加入這段的 PR 說明）；本機沒有 action 的 inline comment MCP server，換成一個同名、同 schema、只記錄呼叫的假 server。CI 上也跑過（elf-team-rules，2026-12-24）：第一次審查 1 次，新發一則總評（PR #245 run 51514247772）；重審 4 次（PR #242），其中 3 次更新同一則留言（run 51514235570、51514710062、51515823842），1 次另發一則新的（run 51516066866，留言 8021660290）。另發新留言的原因沒有查；紅綠燈與規則 25 的留言查核不受影響（那次是 `comment=present`、綠燈）。
- 規則 10 的 `category` 比對用的是一般的 auth / 額度錯誤字樣，實際錯誤訊息的寫法尚未在失敗的 run 上確認；比對不到時印 `other`。
- 規則 5：人開、bot 推送更新的 PR 由 action 的 `checkHumanActor` 拒絕而紅燈，依 v1.0.252 原始碼判斷，尚未實測。
- 規則 23 的放行方式是 elf-team-rules 的決定（Eddie，2026-12-24）；其他 repo 是否照用，待確認。
- `dev` 設了 required status check 之後，直接推到 `dev` 的提交（例如 elf-team-rule 規則 18 的上游同步；規則 26 的 hotfix 合回 2026-12-24 起改經 PR）會不會因為沒有 `review` 結果而被拒，尚未實測；依 GitHub 文件，required status checks 要求提交先在別的分支通過檢查。`main`、`release` 不在這個 ruleset 範圍。
