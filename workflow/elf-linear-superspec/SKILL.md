---
name: elf-linear-superspec
description: 仍在 Linear 的舊單用：當使用者說「照 E-xx 做」或提到 Linear 工作單編號（E- 後接數字）時，一律先載入本指引再判斷工作規模（新單一律開在 YouTrack，從 elf-superspec 的 references/standard-flow.md「新單入口」進入，不在 Linear 開單）。即使是單一開發工作單、只改一行、無 Spec／Plan 或只剩收尾也適用。開維運工作或執行任何 superpowers 步驟時也使用。把 superpowers 生命週期（brainstorming 到 finishing-a-development-branch）接到 Linear ELF EXPRESS 團隊的 [Spec]/[Plan] issue，並涵蓋不改程式的 [維運] 單。也用於發版後清理（刪分支、清理 worktree、release-cleanup）與擔任發版審計員。也用於寫或檢查工作單上 Spec 的驗收條件（新增／修改／移除三組與「前提 → 動作 → 結果」情境）、測試全綠後對照 Spec 查完整性／正確性／一致性，以及同一個 Spec 拆成多張 Plan 時的驗證邊界。
metadata:
  version: 5.2.0
  owner: Elf Express
---

# Linear × superpowers 生命週期

> **適用範圍（Eddie 2026-12-31）**：新單一律開在 YouTrack，從 `elf-superspec` 的 `references/standard-flow.md`「新單入口」進入，照該檔的 15 段標準流程做；MUST NOT 在 Linear 開新單（含在舊 Spec 底下加 Plan、替舊單開 hotfix 單或版號單：一律開在 YouTrack，專案尚未配置 YouTrack 時停下請示 Eddie，不轉移、不雙寫）。本 skill 是**仍在 Linear 的舊單**照舊流程做到結案的做法；Linear 之後廢棄，舊單不遷移、不刪除。新單各段的做法（brainstorming、worktree、TDD、驗證、試車、審查、發版、清理）仍照本 skill 的 `references/step-*.md` 與 `references/orca-*.md`，記錄的地方改成同一個 YouTrack 專案，與 `standard-flow.md` 不同處新單以它為準。

**舊單的標準流程**（Eddie 2026-12-28 定案；新單照 2026-12-31 的 `elf-superspec` `references/standard-flow.md`）：8 個 Task 以上才寫 Spec；不到 8 個只寫 Plan，每張 Plan 最多 5 個 Task，每張各自驗收。Plan 由規格審計審過後發核准卡給統籌，統籌通過才依照計劃派工。實作者寫完後：計劃沒有相依就自己跑測試 → 開草稿 PR → 修到草稿 PR 的 code review 沒有問題（minor 也修）→ 試車員試車；有相依就自己跑測試、貼證據 → 開草稿 PR → 馬上通知順序上的下一家（不等 code review），全部寫完才一起送試車員。試車通過 → PR 審查（兼查密碼外洩等安全問題）→ PR 審查把草稿轉成正式 → 合併卡（Eddie 合併進 `dev`）→ 發版審查出發版卡（Eddie 選發版）→ 快轉。hotfix 只在正式版出問題時走（`references/orca-hotfix-version-tickets.md`）。

**Orca 機器人例外**：你的設定（SOUL）有「Read first」時，只讀它列的檔案，其他等做到那一步、或規則指到時才讀，開工前不用讀完本檔。這只改「什麼時候讀」，不免除任何規則：做到某一步、或規則指到某份檔案時，該處的「必讀」「MUST 先完整讀」照樣適用。沒有機器人角色的 AI（含實作者開的 worker）不適用本例外。機器人與你要做的事對應哪一份，見 `references/orca-roles.md` 開頭的表。

**續做 E-xx 必讀。** 先依步驟 0 決定要載入的指引，不能因工作單只剩收尾而省略。回覆前逐項核對下列交接內容，缺資料寫「未確認」及補查方式，不把工作單留言當成給使用者的回覆。

- 根目錄有 `openspec/`：先載入 `elf-superspec`，回覆須包含它的「續做回覆」適用各行。沒有該目錄就不載入。此時仍須完成適用的巡檢，但給使用者的回覆只寫原流程，連巡檢摘要也不提該目錄或規格層。
- 開發工作單進到步驟 7 時，回覆必列「步驟 6 原驗證留言〈日期與結果〉。巡檢〈已查範圍、結果與待補項〉。收尾留言〈位置或待留〉。開 PR〈前置條件及下一步〉。」草稿 PR 在步驟 5-1 就開（步驟 6 的證據先貼好）；合併前不經過規格審計，PR 審查通過後由它轉正式並出合併卡，合併由 Eddie 做；hotfix 以 `release` 為 base，PR 審查通過後轉正式、不合併，直接通知發版審查（elf-team-rule `references/08-hotfix.md`）。本次重測另列。缺原留言時寫「未確認」，依步驟 6 補驗並留新證據，不得把重測寫成先前的驗證結果。

> **規則以 repo 為準。** 團隊流程的規則寫在 elf-team-rules（本 skill 與 `elf-team-rule`）與 elf-team-tools；Linear 團隊文件只描述過程，兩邊不一致時以這兩個 repo 為準（Eddie 2026-12-28）。「允許發版」記錄（發版審查依 Eddie 在它對話裡按選項卡的選擇記下；沒有卡時的文字備援只收「發版」或「不發版」）、工作單狀態、交接、取消、發版與清理證據都依本流程記錄在 Linear。
>
> | Linear 文件 | 內容 |
> |---|---|
> | 開發流程規範：SuperSpec（superpowers＋OpenSpec）× Linear | 本流程的說明 |
> | 流程總覽（給所有 AI）：從開單到收尾 | 步驟總表、狀態對照、鐵則、接手判斷 |
> | 隊友規範：角色、命名與回報 | 實作負責人與 subagent 的角色、命名、回報 |
> | 分支規範：三種 repo 類型 | 分支用途、命名、發佈、hotfix、git-guard |
> | 流程：維運單 | 不改 repo 的維運工作 |
> | Linear 巡檢規則 | 可自動檢查的規則 R1–R17、W1–W10（R10、R11、W9 已停用） |
>
> 版本紀錄在 `references/changelog.md`。

仍在 Linear 的舊單，Linear 是規格與計畫內容的唯一來源（single source of truth）；新單的唯一來源是同一個 YouTrack 專案（`elf-superspec` 的 `references/standard-flow.md`「工作單系統」）。superpowers 各 skill 照常執行，但**產出寫進 Linear issue，不寫 `docs/superpowers/specs/`、`docs/superpowers/plans/` 檔案**（除非使用者明確要求另存）。superpowers 允許使用者偏好覆蓋這兩個預設位置。

本機副本只有兩種，都不是正本：步驟 1 實作者檢查用的 Spec 暫存檔（檢查完刪除），以及步驟 4 開工時匯出到 worktree `.superpowers/sdd/` 的 Plan 與 Spec，給 superpowers 的 ledger、task brief 與審查包使用（見步驟 4）。匯出檔不進版控；與 Linear 不一致時以 Linear 為準，重新匯出。

階段 Guard 另用兩個小檔，只記單號與核准，也不是正本：步驟 3 核准後由規格審計用核准憑證建立器建立的核准憑證（核准卡），以及步驟 2 建的狀態檔。計畫有沒有核准，以 Plan 上的「計畫已核准」留言為準；憑證只是讓 Guard 讀得到的快取。

每個步驟結束時，都要把結果回寫到對應的工作單（舊單在 Linear，新單在 YouTrack；改狀態、勾 checkbox 或留言），不能只停留在對話裡。讀不到該系統的 MCP 時先告訴使用者，不要改寫到本地檔案，也不改寫到另一個系統。

## 與上游 superpowers 的分工

**執行任何 superpowers skill 前 MUST 先讀 `references/superpowers-differences.md`。** 本 skill 對齊 obra/superpowers **v7.1.0**：流程行為以上游為準，本 skill 覆蓋上游的地方全部列在該檔的表，表外一律照上游做；兩者衝突時以本 skill 為準。更新 superpowers 前也先讀該檔最後一段。

## 先分流：走哪條路

要開新單時，先照 `elf-superspec` 的 `references/standard-flow.md`「新單入口」：聊天預設是討論，各出各的開單卡（一般需求由規格草擬、維運由 `Ops`），Eddie 選「在 YouTrack 建立工作單」才開在 YouTrack。下表的分法（Task 數、單種）新單也照用；寫 Linear 的地方新單改成 YouTrack。

| 這件事… | 走 |
|---|---|
| 要 commit 到 repo，8 個 Task 以上 | 寫 Spec，再寫 Plan（步驟 1、3）；UIUX 設計師和規格草擬同時接 Eddie 的想法，設計稿先給 Eddie 看、他同意後才和 Spec 一起送審（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」） |
| 要 commit 到 repo，不到 8 個 Task | 只寫 Plan，不寫 Spec（步驟 3）；每張 Plan 最多 5 個 Task（6、7 個 Task 就是兩張），驗收條件寫在各自的 Plan，每張各自驗收；有畫面時一律由 UIUX 設計師出擬真設計圖，經規格草擬給 Eddie 看，他同意後才送審（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」） |
| 修改 Linear 流程文件、`elf-team-rules` 的規範與技能，或 `elf-team-tools` | 不開工作單（YouTrack 與 Linear 都不開，兩個 repo 都不開）、不開 Spec／Plan、不送規格審計或其他各組審查、不需要核准憑證：文件維護（`Docs upkeep`）跟 Eddie 談好 → 交統籌（`Dispatcher`）審核 → 通過後由統籌合併 PR 並發版，不用再經過 Eddie，做完告訴他。為什麼：這三項是交給 AI 走的流程本身，由 Eddie、文件維護與統籌一起維護。範圍只限這兩個 repo，各是整個 repo（`references/superpowers-differences.md` 與 elf-team-rules 根目錄 `AGENTS.md`）。先改這兩個 repo，Linear 最後才改 |
| 正式版出問題（hotfix）、版號 | 單一開發工作單，各自的格式見 `references/orca-hotfix-version-tickets.md`；hotfix 只限正式版出問題、簡單的修復，範圍太大就回規格草擬走標準流程；hotfix 改到畫面時先照 `elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」 |
| 不 commit 到 repo（備份、AG 複寫、網路、主機、憑證、帳號、稽核佐證） | **維運單**（見文末「維運單」） |

Task 數由規格草擬判斷，寫在送審留言。同一件事兩者都有時拆兩張：先開維運單把事情做掉，工具化記進後續清單，由 Eddie 挑了再交規格草擬開 Spec／Plan。

單一開發工作單（hotfix 單、版號單）依序用這些上游 skill：

- using-git-worktrees：照步驟 2 建，有 Orca 的電腦用 `orca worktree create`，位置照 Orca 的專案設定，分支用該單編號，不建狀態檔。這種單沒有核准憑證，但要規格審計留「計畫已核准」、統籌派工後才依規則 31 建 worktree，由單上 `實作角色：` 指定的實作者做（hotfix 見 elf-team-rule 規則 25）。
- 錯誤類先用 systematic-debugging 找出根因，再用 test-driven-development。
- verification-before-completion：貼自動測試的證據；有前端畫面變更也只交自動測試結果，不錄影，畫面由試車員試車時錄影與截圖（步驟 6）。
- requesting-code-review：版號單照標準流程沒有相依的那條路（步驟 5-1）；hotfix 由實作者對 `release` 開草稿 PR，交試車員試車，通過後交 PR 審查，順序見 elf-team-rule `references/08-hotfix.md`。PR 審查不可用時停下來告訴 Eddie，不自審、不另派審查者代審。
- receiving-code-review：逐項處理並留言，minor 也修；之後 finishing-a-development-branch。

這種單不匯出、沒有 ledger：審查結果、決定不修的理由直接留言到該單。改到 skill 的單，另照步驟 3 的 writing-skills 做法先跑壓力情境再改。

## Linear 設定（ELF EXPRESS 團隊，key：E）

只適用仍在 Linear 的舊單。YouTrack 新單的模板、標題、label、狀態、估點與自動化照該專案的實際設定，還沒核實的照 `elf-superspec` 的 `references/standard-flow.md`「待確認」停下，不套用本表、不猜。

| 項目 | 值 |
|---|---|
| Spec 模板 | `Spec 設計規格`（建立時自動帶出子 issue `[Plan]`）；不到 8 個 Task 時不開 Spec，直接套 `Plan 實作計畫` 開 Plan |
| 標題 | `[Spec] 主題`、`[Plan][前端] 主題`／`[Plan][後端] 主題`／`[Plan][DB] 主題`（開單時先用 `[Plan] 主題`，寫 Plan、填 `實作角色：` 時才補標籤；標籤照 Plan 的 `實作角色：`：`Frontend implementer` 寫 `[前端]`、`Backend implementer` 寫 `[後端]`、`Database gatekeeper` 寫 `[DB]`；只寫在標題，不寫進描述）；維運單 `[維運] 主題` |
| 階段 label（單選） | `Spec`、`Plan`、`Spec+Plan`（用在 hotfix 單與版號單，`references/orca-hotfix-version-tickets.md`） |
| 工作類型 label（單選） | `新功能`、`改善`、`錯誤`、`維運`；加在 Spec 或單一工作單，Plan 不加；`稽核` 可另加 |
| 已退役 label | `業務需求`、`自主規劃`，不再使用 |
| 狀態 | 待規劃 → 待辦 → 進行中 → 驗證中 → 已完成；另有 已取消、Duplicate、Triage |
| 父子自動化 | 子 issue 全部完成 → 父 issue 自動關閉；子 issue 全部取消 → 父 issue 自動改為已取消；父 issue 關閉**不會**關子 issue |
| Estimate | Spec、Plan 與 `Spec+Plan` 的單（hotfix 單、版號單）**必填**；維運單選填。統籌照 Plan 的點數追進度（3 點約 3 小時） |
| GitHub PR 自動化 | 開草稿 PR → 驗證中；開 PR（轉正式）→ 驗證中；PR 合進 `dev` → 驗證中；PR 有審查活動 → 驗證中；合進 `release` → 不動（`release` 分支只覆寫合併這一項，對 `release` 開的草稿 PR 照預設變驗證中）；其他分支合併 → 已完成；PR 可合併、PR 未合併就關閉 → 不動（讀自 Linear 團隊設定頁，2026-12-16）。已導入 dev／release 的 repo，「已完成」在發版完成後於步驟 7 手動設定；還沒導入的 repo 維持 PR merge → 已完成 |

## 生命週期對照

`#` 是階段編號，也是全文引用的名稱（「步驟 2」「步驟 3」）；**執行順序照表列順序**：步驟 3（寫計畫、核准卡）排在步驟 2（建 worktree）之前，步驟 6（自己跑測試、貼證據）排在步驟 5-1（開草稿 PR）之前。只寫 Plan 時沒有步驟 1。

| # | superpowers | 性質 | Linear 單 | 狀態 | 轉換條件／回寫內容 |
|---|---|---|---|---|---|
| 0 | 開單（只限 2026-12-31 前已在 Linear 開的舊單；新單照 `elf-superspec` 的 `references/standard-flow.md`「新單入口」開在 YouTrack） | — | 8 個 Task 以上：新建 Spec＋子 Plan；不到 8 個：只建 Plan | 待規劃 | 套模板；負責人、專案、estimate；巡檢 R1–R7 自查；回報編號 |
| 1 | brainstorming | 只在寫 Spec 時 | Spec | 待規劃 → 進行中 | 規格草擬與 UIUX 設計師一起接 Eddie 的想法；逐段回放，確認後寫進 Spec；實作者檢查 → 結果補進 Spec；設計稿經 Eddie 同意後和 Spec 一起送規格審計；定案留言「規格已定案」 |
| 3 | writing-plans | 必經 | Plan | 待規劃 → 待辦 | 有 Spec 時 Spec 已定案才開始；計劃盡可能減少相依性，每張只屬於前端、後端或 DB；寫完 5 項自審、設 estimate 後改待辦送審；規格審計留「計畫已核准」、建核准憑證，發核准卡給統籌；統籌通過才派工，或取消核准退回規格草擬 |
| 2 | using-git-worktrees | 必經 | Plan | — | **統籌通過核准卡後才做**；分支用 Plan 編號；基線測試留言；提醒在 Orca 連 Plan 單；建狀態檔 |
| 4-1 | executing-plans（Native） | 二擇一 | Plan | 待辦 → 進行中 | 匯出計畫；每個 Task 完成時勾該 Task 的全部步驟，並留言完成摘要與裁決 |
| 4-2 | subagent-driven-development（Subagent-driven） | 二擇一 | Plan | 待辦 → 進行中 | 同上；留言另含該 Task 的審查結論 |
| S1 | test-driven-development | 必經（每個 Task） | Plan | — | 即 Task 的 5 個步驟；executing-plans 規定開工就載入，subagent-driven-development 的實作者照 Task 的步驟做 |
| S2 | systematic-debugging | 按需 | Plan | — | 現象、根因、修法、新測試留言 |
| S3 | dispatching-parallel-agents | 按需 | Plan | — | 只用在彼此獨立的問題調查；同一張 Plan 的實作 Task 不並行；並行清單與整合結果留言 |
| S4 | writing-skills | 必經（新增或修改 skill 的單；修改 `elf-team-rules` 的規範與技能不開單，照「先分流」） | Plan | — | 每個要改的 skill 先跑壓力情境（RED），改完用同一組情境再跑（GREEN）；兩次的結果留言 |
| 6 | verification-before-completion | 必經・保險② | Plan（有 Spec 時含 Spec） | 維持進行中 | 實作者在自己的工作樹跑測試、貼自動測試的證據；有沒有相依都在開草稿 PR 之前完成；有前端畫面變更時實作者不錄影，錄影與截圖由試車員試車時做；勾自己負責的驗收條件 |
| 5-1 | requesting-code-review | 必經・保險① | Plan | 進行中 → 驗證中（開草稿 PR 時自動；沒有變才手動改） | 實作者開草稿 PR，追蹤草稿 PR 的 code review（CI 上的自動 AI 審查），minor 也修；沒有相依就交試車員，有相依就通知下一家、最後一家寫完才交試車員（Plan 寫明要等上游合進 `dev` 的除外，見 elf-team-rule 規則 17 (6)）；試車通過後交 PR 審查，兼查密碼外洩等安全問題；審查留言含驗收條件逐條對照 |
| 5-2 | receiving-code-review | 必經 | Plan | 維持驗證中 | 自動審查、試車員與 PR 審查的每一項都在原單修好（minor 也修）；修好後從自己跑測試重走；試車與 PR 審查各自最多退回 5 次 |
| 7 | finishing-a-development-branch | 必經 | Plan →（自動）Spec | 開草稿 PR／開 PR／合進 `dev` → 驗證中（自動）；發版完成 → 已完成（手動）；或 已取消 | PR 審查通過後轉正式、出合併卡，Eddie 合進 `dev`；發版審查出發版卡，Eddie 選「發版」後由發版審查記錄並快轉（規則 39；elf-team-rules 與 elf-team-tools 由統籌審核後合併並發版）；巡檢全規則自查；已完成的三個條件見 elf-team-rule 規則 10 |

## 各步驟做法

每一步的完整做法在 `references/step-*.md`，**做到哪一步就先完整讀那一份**；下面每一步只列最不能違反的幾條，不能代替該檔。為什麼：全部放在一個檔時，每次載入都要約 28k token；拆開後只讀用得到的部分。

### 0. 找到或建立工作單

**先看 repo 根目錄有沒有 `openspec/`。** 有就 MUST 在判斷下表的步驟之前讀 `elf-superspec` 的 `SKILL.md`（單一開發工作單、hotfix 也要讀，由它判斷走不走規格層）；之後每一步的規格層動作照它的 `references/openspec-spec-layer.md`。沒有 `openspec/` 時照原流程，回覆也不提規格層。

- **有編號**（如 `E-31`）：用 Linear MCP `RetrieveEntities` 按 Issue 編號讀取，按需選取 `parentIssue`、`subIssues` 及狀態，分頁讀全。是 Spec 就再讀子 issue（label `Plan`）；是 Plan 就先讀父 issue（Spec；沒有父 issue 就是只寫 Plan 的單）。依下表判斷在哪一步，從那裡接續，**不要從頭來**：

  | 看到的狀態 | 現在在 |
  |---|---|
  | Spec 待規劃，或進行中、沒有「規格已定案」留言 | 步驟 1 |
  | Spec 有「規格已定案」、Plan 待規劃；或沒有 Spec 的 Plan 待規劃 | 步驟 3（先在 Linear 寫計畫） |
  | Plan 待辦、沒有「計畫已核准」留言，或最後一則「計畫已修改 vN」「核准撤回」之後沒有新的核准 | 步驟 3（等規格審計，不得開工） |
  | Plan 待辦、已核准、統籌還沒留「已派工」 | 步驟 3（等統籌處理核准卡） |
  | Plan 待辦、已派工、還沒有本 Plan 的 worktree | 步驟 2（建 worktree、分支與狀態檔；有相依的等上一家通知） |
  | Plan 待辦、已派工、已有 worktree | 步驟 4（開工） |
  | Plan 進行中、還有 Task 沒勾完 | 步驟 4（先讀 ledger，見步驟 4「續跑」） |
  | Plan 進行中、Task 全部勾完 | 步驟 6（自己跑測試、貼證據），之後步驟 5-1 開草稿 PR |
  | Plan 驗證中、PR 還是草稿 | 步驟 5（看留言：修 code review、等試車、修試車退回、等 PR 審查或修審查意見）；單上沒有步驟 6 的證據留言時先補步驟 6 |
  | Plan 驗證中、PR 已轉正式、還沒合進 `dev` | 步驟 7（等 Eddie 在合併卡合併） |
  | Plan 驗證中、PR 已合進 `dev` | 步驟 7（等發版） |

  Spec 底下有兩張以上 Plan 時，判斷表逐張 Plan 套用：Spec 那幾列看 Spec，Plan 那幾列看自己負責的那張；已定案的 Spec 不因多一張 Plan 而回步驟 1。一個 session 只接一張 Plan（elf-team-rule 規則 31）。

  Plan 從開草稿 PR 到發版完成，狀態一直是「驗證中」：開草稿 PR、轉正式、PR 審查、合進 `dev` 都不會改變它，仍照留言紀錄判斷在步驟 5 或 7，不要回步驟 4；狀態與這裡寫的不符時，改回「驗證中」並留言觀察到的變化。

- **新需求**：還沒載入 `elf-superspec` 就先載入，照它的 `references/standard-flow.md`「新單入口」開在 YouTrack（聊天預設是討論，Eddie 在規格草擬的選項卡選「在 YouTrack 建立工作單」才開；查重或開單失敗停下告訴 Eddie，MUST NOT 改開到 Linear；專案尚未配置 YouTrack 時不開單、不轉移、不雙寫）。**MUST NOT 在 Linear 開新單**，在舊 Spec 底下加 Plan、替舊單開 hotfix 單或版號單也一樣。下面這段與之後幾項是 2026-12-31 前在 Linear 開單的做法，保留給讀舊單的開單紀錄與「舊單轉換規則」對照，不再用來開新單；YouTrack 新單的欄位照該專案實際設定（`standard-flow.md`「待確認」第 1 項）。原做法：分流後要開單時，先判斷 Task 數（「先分流」）：8 個以上用 Linear 工具在團隊 `ELF EXPRESS` 套用模板 `Spec 設計規格` 建立 `[Spec] 主題`，確認底下有 `[Plan]` 子 issue（沒有就手動建：套用模板 `Plan 實作計畫`、parent 為此 Spec、label `Plan`、狀態 待規劃），並把子 issue 標題改成 `[Plan] 主題`；不到 8 個只套 `Plan 實作計畫` 建 `[Plan] 主題`（label `Plan`、狀態 待規劃），需要兩張就建兩張。標籤 `[前端]`、`[後端]`、`[DB]` 在寫 Plan、填 `實作角色：` 時才補進標題（`references/step-3-writing-plans.md`）。
- 建立後立即設定 **estimate**，依目前對需求規模的初估。
- **每張單都要設負責人（Eddie）與專案**；找不到適合的專案就問使用者，不自行開專案、不留空。
- Spec 加一個**工作類型** label；Plan 只加 `Plan`。
- 不排週期（Cycle 已停用）：「待辦」表示已自審送審；統籌通過核准卡後派工，先後看優先級；舊單上已有的週期不用清。
- 一件事拆成**兩組以上** Spec＋Plan 時，放在同一個專案，有先後順序的用 blocked by 標出，不建里程碑。大型主題用專案分組，**不用父單**。
- 專案狀態：開第一張單時從「積壓案件」改「規劃中」；第一張 Plan 進入進行中時改「進行中」；專案是否「已完成」問使用者。
- 對新建的單跑巡檢 R1–R7 自查，有錯先修正。
- 回報編號，例如「Spec E-31 / Plan E-32」或「Plan E-32、E-33」。

### 1. brainstorming → Spec（只在 8 個 Task 以上時）

**MUST 先完整讀 `references/step-1-brainstorming.md` 再做這一步。** 不讀也不能違反的：

- 規格草擬和 UIUX 設計師一起接 Eddie 的想法；設計稿交規格草擬，先給 Eddie 看、他同意後才和 Spec 一起送規格審計（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」，舊單也適用）。規格審計退回時兩位一起改；規格草擬不認同退回時才請統籌仲裁，統籌定案、兩邊照做，仲裁算一次退回。
- 規格審計留言「規格已定案」才算定案；定案前不寫程式、不建專案、不寫 Plan。
- 驗收條件分新增／修改／移除三組，每條至少一個「前提 → 動作 → 結果」情境。
- AI 自己做的決定標「AI 的決定」，不寫成使用者同意的。Spec 維持進行中，不手動關閉。
- 每次送審與重送前做送審前自查（`references/pre-submit-check.md`），拿基線上的程式核對，留言附 `送審前自查：…` 一行。

### 3. writing-plans → Plan

**MUST 先完整讀 `references/step-3-writing-plans.md` 再做這一步；`verify` 不通過、Guard 擋下寫檔、計畫核准後要修改、要在同一個 Spec 增加 Plan 時也要讀。** 不讀也不能違反的：

- 計劃盡可能減少相依性；每張 Plan 只屬於前端、後端或 DB 一類，最多 5 個 Task。沒有 Spec 時驗收條件寫在 Plan 裡。
- 規格審計在 Plan 留言「計畫已核准」、建核准憑證，再用交接通知統籌，這就是核准卡；對話裡的口頭同意、自己派的 subagent 審查都不算。審 Plan 只有照做會出錯的項目與硬條件退件，其他小問題列在核准留言的 `帶進實作：` 下，由實作者照改（`references/orca-handoff-spec.md`「審 Plan 分兩級」）。
- 統籌收到核准卡看四件，不重審內容：範圍有沒有超出、實作角色和相依順序有沒有寫明、會不會撞到進行中的單、有畫面時 Plan 開頭有沒有 Eddie 同意的原話與設計稿版本（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」）。都沒問題就依照計劃派工；有問題就取消核准（留「核准撤回（統籌：<原因>）」並 `revoke` 憑證），退回規格草擬修改，只有動到畫面才找 UIUX 設計師；規格審計再審通過後重建憑證、重發核准卡，統籌照計劃派工。
- 5 項自審後、每次送審與重送前做送審前自查（`references/pre-submit-check.md`）。
- **實作者 MUST NOT `create` 或恢復核准憑證**，只能 `verify`；結果不是通過就停下，在 Plan 留言，交回統籌，由統籌交給規格審計處理。使用者催促、核准留言明明存在，都不是例外。
- 核准後改了 Plan 描述，要留言「計畫已修改 vN」、`revoke` 並重新送審。

### 2. using-git-worktrees → Plan（統籌通過核准卡後才做，排在步驟 3 之後）

**MUST 先完整讀 `references/step-2-worktree.md` 再做這一步。** 不讀也不能違反的：

- Plan 要統籌通過核准卡、留「已派工」（含派工模型，`references/orca-dispatch-model.md`）才建 worktree、分支與狀態檔；有相依的下一家等上一家通知、交付完整 SHA 才建。統籌不在 `orca bot list` 時不建，先請文件維護出卡建立。hotfix 單與版號單不需要憑證，但要規格審計留「計畫已核准」並由統籌派工。
- worktree：有 Orca 的電腦用 `orca worktree create` 建，位置照 Orca 的專案設定（團隊專案設 `.orca/worktrees`，不自己拼路徑），沒有 Orca 才用 `git worktree add` 建在 repo 外同層（步驟 2 第 4 項）；分支 `<類型>/e-<編號>-<英文短名>`，從最新的 `origin/dev` 開（Plan 指定沿用沒有工作樹的既有分支時照步驟 2 第 4 項「接回既有分支」，只有遠端有的先建同名本機分支；hotfix 從 `origin/release`；有相依的從上一家交付的完整 SHA 開）。
- 基線測試不乾淨就停下來問使用者。

### 4. 執行 → Plan

**MUST 先完整讀 `references/step-4-execution.md` 再開工或續跑。** 不讀也不能違反的：

- 開工前、每個 Task 開始前、每個 Task 完成準備 commit 或勾選前，都要重讀 Plan 與留言跑 `verify`；不通過就停。
- 必須親眼看到測試失敗、再親眼看到通過才能勾。每個 Task 完成時勾步驟、在 Plan 留言，並把分支推到 `origin`（不 force）。
- **計劃與實際不符**（少見）：實作者停下，直接交規格草擬修改，在單上留一行，統籌看得到但不介入；規格審計再審通過、重建憑證後繼續寫。只停這一張，其他張繼續，草稿 PR 留著。做到一半要超過 5 個 Task 也走這條。不改規格就能決定的小事照上游的裁決制自己決定、記下理由。開發中改到畫面時，不論哪一級、當場能決定的小事也一樣，先停下改畫面的部分，給 Eddie 看新的設計稿、更新 Plan 開頭後才繼續（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」第 6 項）。MUST 停下來問的：不可逆或破壞性的操作、安全相關的動作、worktree 以外的副作用（合併、推送共用分支、發佈）、git 停止條件（elf-team-rule 規則 13）、基線測試不乾淨、連續 3 次修不好。
- 改簽名、搬移、重構或刪除前，先照 `elf-codegraph` 查影響範圍；第一次交給 PR 審查前，在單上留言「影響範圍」。
- 範圍內的問題（含 minor）在原單修好。不屬於這張單的 bug 不修，寫進「後續清單」，交給試車員確認，不開新單（`references/orca-no-new-tickets.md`）。
- 不閒等：統籌照點數追進度（3 點約 3 小時），不要首步證據；等共用測試主機時先做不用主機的事；共用主機上每一批測試照統籌寫的時間與失敗上限，到了就結束、交還主機再分析；一台遠端主機一次最多跑三張單，由統籌安排，沙盒明寫記憶體上限，同一張單最多同時跑兩個指令、前端全套一台一次一份、負載到核心數就先等；統籌收回主機時單還沒做完，當場排好下一個時段或寫明何時再排（`references/step-4-execution.md`「不閒等」）。
- 續跑時先看 ledger 與 `git log`，已完成的 Task 不重派。
- 依檔案清單只載入對應的領域 skill（`references/domain-skills.md`），證據留言寫 `領域 skill：…`。

### 5-1. requesting-code-review（保險①：查品質）

**MUST 先完整讀 `references/step-5-code-review.md` 再做 5-1 與 5-2。** 不讀也不能違反的：

- 有沒有相依都是步驟 6 的證據已留言才開草稿 PR（描述只寫 Plan 編號）。沒有相依：追蹤草稿 PR 的 code review（CI 上的自動 AI 審查），minor 也修，沒有未處理的項目再交試車員。有相依：開了草稿 PR 就馬上通知順序上的下一家（不等 code review、不通知統籌；通知附步驟 6 證據，下一家從這個 SHA 開工）；最後一家寫完時確認全部完成，把各張 PR 一起交試車員（Plan 寫明要等上游合進 `dev` 的除外，見 elf-team-rule 規則 17 (6)）。hotfix 照規則 25 對 `release` 開草稿 PR 再交試車員（elf-team-rule `references/08-hotfix.md`）。
- 試車通過後交 PR 審查；PR 審查兼查密碼外洩等安全問題，發現密碼外洩這類問題不寫在 PR 上，私下告訴 Eddie。不自審、不另派人代審，PR 審查不可用就停下告訴 Eddie。
- PR 審查用與實作者**不同的模型**；模型相同、或由實作者的 session 自己派出的審查，都不算保險①。
- PR 審查通過後由它把草稿轉成正式、出合併卡；任何 AI 都不合併 PR（唯一例外：elf-team-rules 與 elf-team-tools 由統籌審核通過後合併並發版，elf-team-rule 規則 39「elf-team-rules 與 elf-team-tools 例外」）。

### 5-2. receiving-code-review

讀同一份 `references/step-5-code-review.md`。逐項對照程式碼核對、留言處理方式；自動審查、試車員與 PR 審查的每一項（含 minor）都在原單修好，或附理由反駁、對方接受；不寫進「後續清單」。試車員退回給寫那部分的人（前端退前端、後端退後端、DB 退 DB）。修好後從自己跑測試重新走一遍；試車與 PR 審查各自計次，各最多退回 5 次，之後停下問 Eddie。

### 6. verification-before-completion（保險②：查正確性）

**MUST 先完整讀 `references/step-6-verification.md` 再做這一步，並照 `references/spec-verification.md` 對照 Spec（沒有 Spec 時對照 Plan 的驗收條件）。** 不讀也不能違反的：

- 實作者在自己的工作樹跑測試；開了草稿 PR 之後，CI 在團隊的 elf-ci runner 上跑。Plan 維持進行中，不手動改狀態。
- 沒有證據（指令、exit code、通過／失敗數）不說完成；測試全綠不等於做完，還要對照 Spec 查完整性、正確性、一致性。
- 有前端畫面變更時實作者只交自動測試的結果，不錄影、不留「畫面實測」留言。實際操作、錄影與截圖由試車員試車時做，預設在 Vercel Sandbox 裡做，Sandbox 做不到的照計畫指定的主機做；用 linear-upload（`node ~/.local/share/elf-team-tools/workflow/elf-linear-superspec/scripts/linear-upload.cjs`；這台電腦沒有 elf-team-tools 的 clone 時，先照 elf-team-tools 的 README（「安裝、更新與退回」）安裝或更新；做不到就停下來告訴 Eddie，不要改用舊版本的檔案）上傳成單上的附件、寫在「試車報告」裡（見 `references/step-6-verification.md`，在哪裡試車見其中「試車在哪裡做」）。
- AI 不在正式環境執行變更。

### 7. finishing-a-development-branch

**MUST 先完整讀 `references/step-7-finishing.md` 再收尾、發版、清理或取消 Plan。** 不讀也不能違反的：

- 開發分支只能走 PR 合進 `dev`，由 Eddie 在 PR 審查的合併卡合併（elf-team-rules 與 elf-team-tools 由統籌審核後合併，規則 39 例外）；巡檢全部規則跑完才告訴 Eddie 可以合併。
- 發版只由發版審查在 Eddie 選「發版」後執行（elf-team-rules 與 elf-team-tools 例外：統籌審核通過後發版，規則 39）。同一個 Spec 有多張 Plan 時全部合入才出一張發版卡；沒有 Spec 的 Plan 每張各自出。發版完成、規則 10 的三個條件都滿足才改已完成。這兩個 repo 不開單，沒有 Plan 可結，規則 10 的結單與本步驟的清理條件不是它們要照的條件；它們的分支與 worktree 一樣保留，等 Eddie 指定由誰清理哪些（elf-team-rules 根目錄 `AGENTS.md`「Branch workflow」）。
- 發版完成前不刪本單的分支與 worktree；清理只由維運（`Ops`）機器人用 `release-cleanup` 做，先 dry-run，不預先管線輸入 `yes`。
- `discard` 與「已取消的 Plan」只改 Linear 狀態；AI 不刪分支或 worktree，也不給刪除指令。

## 隊友（subagent）規則摘要

**派任何 subagent 前 MUST 先讀 `references/teammates.md`**（角色、顯示名稱、模型級別、換人與並行規則）。派發時一律明確指定模型；審查隊友必須全新、沒看過實作過程；同一張 Plan 的實作隊友不並行。

## git 安全規則摘要

完整規則見 elf-team-rule。

- 不在 `main`、`release` 上提交，不 force push；正式環境一律部署 `release`；測試環境可以部署 Eddie 指定的分支或提交，沒指定就用 `release`；`main` 不當部署來源。
- 所有改動經開發分支進 `dev`，不直接在 `dev` 上開發；任何 AI 角色都不推 `dev`，只有一個例外：第 1、2 種只含上游提交、沒有衝突的規則 18 上游同步；規則 26 的 hotfix 合回經 PR。發版授權只認 Eddie 在發版審查自己的對話裡按選項卡的「發版」（直接打「允許發版」不算），由發版審查記成「允許發版」留言；其他 AI 不代記、不轉述（規則 39）。
- 快轉 `release` 前，要發佈的提交上每個 check run 都必須通過；沒有 CI 時需 Eddie 明確同意例外。
- 不繞過 git-guard（`--no-verify`、改 `core.hooksPath`、改 hook）；未經 Eddie 同意不使用 `ELF_ALLOW`。
- 遇到衝突一律先回報使用者，不自行解決。

## 維運單（不 commit 到 repo 的工作）

完整規則見《流程：維運單》。**新的維運單也開在 YouTrack**，不在 Linear 開：由 `Ops` 查重後出自己的 Orca 原生開單卡，Eddie 明確選了「在 YouTrack 建立工作單」才由 `Ops` 建；未回答、取消、選「繼續討論」都不寫入，規格草擬不建維運單（Eddie 2026-12-31：「應該各出各的卡」，`elf-superspec` 的 `references/standard-flow.md`「新單入口」）。仍在 Linear 的舊維運單照下列做到結案。維運單由維運（`Ops`）開、由它做：Eddie 交代的，或固定檢查項目異常時（同一異常不重複開；`references/orca-roles.md` 維運列 ④）。

- 標題 `[維運] 主題`；單一工作單、不建子單；label 工作類型 `維運`（涉及稽核加 `稽核`）；負責人與專案必填；estimate 選填。
- 描述用範本：目的／影響範圍（系統、主機、IP、是否影響正式營運、是否停機）／回復方式（影響正式營運時必填）／檢查清單／結果。
- 狀態：待規劃 → 待辦 → 進行中 → 驗證中（等結果確認）→ 已完成。
- 每勾一項就留言證據（指令與輸出、截圖、時間）；含 `稽核` 的單沒有證據不得完成。留言不貼密碼、金鑰、連線字串，改寫「存於 Bitwarden：<集合>/<項目>」。
- **AI 不得自行在正式環境執行變更**（AIRSET 資料庫、AG、防火牆、核心交換器、正式主機）：AI 可以準備指令、做唯讀檢查、整理證據，由 Eddie 執行或明確授權。
- 收尾前跑巡檢 R1、R2、R6、R7。

## 巡檢自查

規則見《Linear 巡檢規則》。目前沒有自動巡檢，靠下面的自查。

- 步驟 0 開單後：對新建的單跑 R1–R7。
- 步驟 2 執行前：統籌已留「已派工」，有相依的已收到上一家交付的完整 SHA；不全就不建 worktree、分支與狀態檔。
- 步驟 4 開工前：確認 R13（Plan 已有「計畫已核准」留言），以及 verify 通過（見步驟 4「開工」）；本 Plan 的狀態檔已建立（同一個 Spec 第二張以後是 `E-<Plan 編號>.yaml`；沒有 Spec 的 Plan 是 `E-<Plan 編號>.yaml`，`ticket` 與 `plan` 都寫 Plan 編號）。
- 步驟 7 收尾前：對該 Spec＋Plan 跑全部規則，有錯誤先修正再收尾。適用規格層時，最後一張適用的 Plan 交試車員前確認本 Spec 的 change（`e-<Spec 編號>-<名稱>`；沒有 Spec 的現況校正是 `e-<Plan 編號>-<名稱>`，`elf-superspec` 固定規則 6）已歸檔；別張工作單的活躍 change 不算。
- 維運單收尾前：跑 R1、R2、R6、R7。

## 舊單轉換規則

- **不改 repo 的維運工作**：改走維運單，標題改為 `[維運] 主題`。
- **需要設計與實作、尚未動工的舊單**：8 個 Task 以上的改名為 `[Spec] 主題`、加 label `Spec`，原描述整理進 Spec 模板章節（原文保留在「背景與限制」），再建立子 issue `[Plan] 主題`（label `Plan`、parent 為此 Spec）；不到 8 個的改名為 `[Plan] 主題`、加 label `Plan`，原描述整理進 Plan 模板。標籤 `[前端]`、`[後端]`、`[DB]` 在寫 Plan、填 `實作角色：` 時才補進標題（`references/step-3-writing-plans.md`）；狀態依規格或計畫是否定案設定。
- **已在實作中的舊單**：同上，並把已完成的工作寫進 Plan 且勾選，Plan 狀態照實際進度設定，Spec 維持進行中。
- 不刪除舊單、不改編號；轉換時在舊單留言「已轉為新流程」並附日期。

## 原則

- superpowers 的做法以上游為準；本 skill 只補上游沒有的部分，覆蓋上游的地方都列在「與上游 superpowers 的分工」。發現兩邊矛盾、表上又沒列時，停下來問使用者，不自行挑一邊。
- 實作者審查時的對象依序是草稿 PR 上的自動 AI 審查、試車員、PR 審查（做的途中看到範圍外的 bug，照步驟 4 交給試車員確認）；不送 handoff 給規格審計；計劃與實際不符時直接交規格草擬（步驟 4）；本 skill 寫「在 Plan 留言請規格審計…」的其他情況（`verify` 沒通過、Guard 擋下），留言後交回統籌，由統籌交給規格審計；統籌不在 `orca bot list` 時先請文件維護出卡建立，不直接回報規格審計（`references/orca-handoff.md` 與 `references/orca-handoff-spec.md`）。
- 階段 Guard 擋下寫檔時不繞過：不改用 Bash／PowerShell 寫檔、不為了通過去改狀態檔、不停用或修改 hook；只跑 `verify` 確認核准憑證，不 `create`、不恢復憑證，停下請規格審計處理（多半是核准憑證還沒建立或已失效，由規格審計判斷；其他原因才問使用者）。4-2 的實作隊友回報被 Guard 擋下時也一樣，不換模型、不重派，先跑 `verify`，結果不是通過就請規格審計處理。
- 兩道保險（5-1、6）即使是小任務也不省略；沒有證據不說完成。
- Spec 與 Plan 都必須設定 estimate，未設定不得進入下一步；label `Spec+Plan` 的單（hotfix 單、版號單）也一樣，開單者送審前設好，審計員沒看到就退回；範圍變動時同步更新。留言中的工時預估不能取代 estimate 欄位。
- 不手動把 Spec 改為已完成，交給自動化關閉；自動化沒關時，依步驟 7 由發版審計員手動設定並留言。Spec 已完成就代表整件事做完。
- 8 個 Task 以上寫一個 Spec，底下依前端、後端、DB 與每張最多 5 個 Task 拆成多張 Plan（elf-team-rule 規則 16、17）；要做 Spec「不做的事」或拆出來的是獨立需求，才另開一組。
- 工作單**最多兩層**（Spec → Plan），Plan 底下不開子工作單，Task 一律是 Plan 描述裡的打勾清單。
- 多個 AI 同時開發（Orca）：照 elf-team-rule 規則 31–36（一個 AI 只負責一個 worktree、一條分支、一張 Plan；確認工作目錄是這張 Plan 的 worktree；別張單只留言；共用本機狀態與共用路徑先確認沒人在用；收尾清自己的暫存檔，worktree 與分支列在收尾留言、發版完成前不刪）。另外：先在 Plan 留言認領；不切分支、不碰主目錄、不改別人的 Plan；兩張 Plan 會改到同一個檔案時由統籌排先後、在兩張單留言，hotfix 優先，排不出來才問 Eddie，實作者發現會撞時交統籌，不自己排；規則 32 的 blocked by 與「## 並行」不變。
- 狀態變更、裁決（偏離計畫的決定）、審查與驗證結果都要在 Linear 留言，保留稽核可追溯的完整紀錄；裁決隨每個 Task 完成時留言，PR 審查後再留一則總表。
- 修改規則時先改本 skill（和 elf-team-tools），Linear 最後才改。新增可檢查的規則時同步加進巡檢規則。

## 待確認

尚未實測或尚未決定的項目在 `references/open-items.md`：模型級別對應的名稱、`EnterWorktree` 的 `path` 參數、沒有 `release` 的 repo 怎麼收尾、延後項目要不要抄進 PR 描述、hotfix 的保險①、handoff 交接的實測狀況、跨機器建立核准憑證。碰到這些情況先讀它；結果不同時以實測為準並更新該檔。
