---
name: elf-linear-superspec
description: 當使用者說「照 E-xx 做」或提到 Linear 工作單編號（E- 後接數字）時，一律先載入本指引再判斷工作規模。即使是單一開發工作單、只改一行、無 Spec／Plan 或只剩收尾也適用。開維運工作或執行任何 superpowers 步驟時也使用。把 superpowers 生命週期（brainstorming 到 finishing-a-development-branch）接到 Linear ELF EXPRESS 團隊的 [Spec]/[Plan] issue，並涵蓋不改程式的 [維運] 單。也用於發版後清理（刪分支、清理 worktree、release-cleanup）與擔任發版審計員。也用於寫或檢查工作單上 Spec 的驗收條件（新增／修改／移除三組與「前提 → 動作 → 結果」情境）、測試全綠後對照 Spec 查完整性／正確性／一致性，以及同一個 Spec 拆成多張 Plan 時的驗證邊界。
metadata:
  version: 3.44.0
  owner: Elf Express
---

# Linear × superpowers 生命週期

**主線 Plan 交接**依 elf-team-rule 規則 17（Eddie 2026-12-23，卡 771）：同一個 Spec 的多張 Plan 每張各開一份 PR；每張自測後先交試車員（`Test driver`）試車，通過後由試車員開草稿 PR，再由 PR 審查獨立審查、跑必要 CI；全組合入後由試車員驗收整個 Spec。草稿審查通過後由 PR 審查轉正式並安排最終複審（Eddie 2026-12-23，卡 781）。**不再新開小修正單**（Eddie 2026-12-23，卡 771：「以後沒有小修正單」）；要 commit 的走 Spec／Plan（Linear《流程總覽》）；hotfix 單與版號單另有自己的格式（`references/orca-hotfix-version-tickets.md`）。試車組與修復組停用（`references/orca-roles.md`）。Linear 正本已同步更新（2026-12-24），兩邊衝突時以 Linear 為準。

**Orca 機器人例外**：你的設定（SOUL）有「Read first」時，只讀它列的檔案，其他等做到那一步、或規則指到時才讀，開工前不用讀完本檔。這只改「什麼時候讀」，不免除任何規則：做到某一步、或規則指到某份檔案時，該處的「必讀」「MUST 先完整讀」照樣適用。沒有機器人角色的 AI（含實作者開的 worker）不適用本例外。機器人與你要做的事對應哪一份，見 `references/orca-roles.md` 開頭的表。

**續做 E-xx 必讀。** 先依步驟 0 決定要載入的指引，不能因工作單只剩收尾而省略。回覆前逐項核對下列交接內容，缺資料寫「未確認」及補查方式，不把工作單留言當成給使用者的回覆。

- 根目錄有 `openspec/`：先載入 `elf-superspec`，回覆須包含它的「續做回覆」適用各行。沒有該目錄就不載入。此時仍須完成適用的巡檢，但給使用者的回覆只寫原流程，連巡檢摘要也不提該目錄或規格層。
- 開發工作單進到步驟 7 時，回覆必列「步驟 6 原驗證留言〈日期與結果〉。巡檢〈已查範圍、結果與待補項〉。收尾留言〈位置或待留〉。開 PR〈前置條件及下一步〉。」Spec／Plan 的草稿 PR 在步驟 5-1 就開（步驟 6 的證據先貼好）；合併前不經過規格審計，主線草稿通過後由 PR 審查轉正式、安排複審並出合併卡（卡 781），合併由 Eddie 做；hotfix 以 `release` 為 base，由 PR 審查轉正式並獨立複審（Linear《流程步驟 5》第 8 點）後直接通知發版審查，不出合併卡、不用 GitHub 合併（elf-team-rule `references/08-hotfix.md`「發佈順序」）。本次重測另列。缺原留言時寫「未確認」，依步驟 6 補驗並留新證據，不得把重測寫成先前的驗證結果。

> **正本在 Linear。** 本 skill 是 Linear 團隊文件的執行摘要，兩邊衝突時以 Linear 文件為準，並提醒使用者更新本 skill。「允許發版」記錄（發版審查依 Eddie 在它對話裡按選項卡的選擇記下；沒有卡時的文字備援只收「發版」或「不發版」）、工作單狀態、交接、取消、發版與清理證據都依本流程記錄在 Linear。
>
> | 文件 | 內容 |
> |---|---|
> | 開發流程規範：SuperSpec（superpowers＋OpenSpec）× Linear | 本流程的完整規範 |
> | 流程總覽（給所有 AI）：從開單到收尾 | 步驟總表、狀態對照、七條鐵則、接手判斷 |
> | 隊友規範：角色、命名與回報 | 實作負責人與 subagent 的角色、命名、回報 |
> | 分支規範：三種 repo 類型 | 分支用途、命名、發佈、hotfix、git-guard |
> | 流程：維運單 | 不改 repo 的維運工作 |
> | Linear 巡檢規則 | 可自動檢查的規則 R1–R16、W1–W9（R10、R11、W9 已停用） |
>
> 版本紀錄在 `references/changelog.md`。

Linear 是規格與計畫的唯一來源（single source of truth）。superpowers 各 skill 照常執行，但**產出寫進 Linear issue，不寫 `docs/superpowers/specs/`、`docs/superpowers/plans/` 檔案**（除非使用者明確要求另存）。superpowers 允許使用者偏好覆蓋這兩個預設位置。

本機副本只有兩種，都不是正本：步驟 1 實作者檢查用的 Spec 暫存檔（檢查完刪除），以及步驟 4 開工時匯出到 worktree `.superpowers/sdd/` 的 Plan 與 Spec，給 superpowers 的 ledger、task brief 與審查包使用（見步驟 4）。匯出檔不進版控；與 Linear 不一致時以 Linear 為準，重新匯出。階段 Guard 另用兩個小檔，只記單號與核准，也不是正本：步驟 3 核准後由留下核准的規格審計依 Linear 核准留言用核准憑證建立器建立的核准憑證、步驟 2 建的狀態檔；計畫有沒有核准，以 Plan 上的「計畫已核准」留言為準，Linear 留言是核准的唯一正本，憑證只是讓 Guard 讀得到的快取。

每個步驟結束時，都要把結果回寫到對應的 Linear 單（改狀態、勾 checkbox 或留言），不能只停留在對話裡。讀不到 Linear MCP 時先告訴使用者，不要改寫到本地檔案。

## 與上游 superpowers 的分工

**執行任何 superpowers skill 前 MUST 先讀 `references/superpowers-differences.md`。** 本 skill 對齊 obra/superpowers **v7.1.0**（2026-12-11）：流程行為以上游為準，本 skill 覆蓋上游的地方全部列在該檔的表，表外一律照上游做；兩者衝突時以本 skill 為準。更新 superpowers 前也先讀該檔最後一段。

## 先分流：走哪條路

| 這件事… | 走 |
|---|---|
| 要 commit 到 repo，且需要設計 | 本 skill 的 Spec／Plan 流程 |
| 要 commit 到 repo，但不需要設計（明確錯誤修正、小型改善） | 不再新開小修正單（Eddie 2026-12-23，卡 771：「以後沒有小修正單」；原本開單一開發工作單，即小修正單）。之後走 Spec／Plan（Linear《流程總覽》：要 commit 的走 Spec／Plan）。範圍外發現的錯誤由試車員確認後寫進原單後續清單，Eddie 挑了才把證據交規格草擬（Linear《流程總覽》鐵則 6），小型改善由規格草擬寫（`references/orca-no-new-tickets.md`） |
| 修改 Linear 流程文件、`elf-team-rules` 的規範與技能，或 `elf-team-tools` | 不開 Linear 單（兩個 repo 都不開）、不開 Spec／Plan、不送規格審計或其他各組審查、不需要核准憑證：文件維護（`Docs upkeep`）跟 Eddie 談好 → 交統籌（`Dispatcher`）審核 → 通過後由統籌合併 PR 並發版，不用再經過 Eddie，做完告訴他。為什麼：這三項是交給 AI 走的流程本身，由 Eddie、文件維護與統籌一起維護；範圍只限這兩個 repo，各是整個 repo（Eddie 2026-12-24，`elf-team-tools` 同日加入，Linear《開發流程規範》「修改本規範」；`references/superpowers-differences.md` 與 elf-team-rules 根目錄 `AGENTS.md`）。先改 Linear，再照 Linear 改 skill |
| 緊急修正（hotfix）、版號 | 單一開發工作單，各自的格式見 `references/orca-hotfix-version-tickets.md`（原本借用小修正單的格式，做法不變） |
| 不 commit 到 repo（備份、AG 複寫、網路、主機、憑證、帳號、稽核佐證） | **維運單**（見文末「維運單」） |
| 不確定要不要設計 | 先開 Spec，用 brainstorming 談。brainstorming 判斷為快速小事或小變更時，照樣寫 Spec＋Plan，不取消 Spec（Linear《流程總覽》：要 commit 的走 Spec／Plan）。原本**先**把 Spec 改為已取消、**再**改 Plan（子單先關可能觸發父單自動改為已取消），改開小修正單；2026-12-23 起不再新開小修正單（卡 771） |

同一件事兩者都有時拆兩張：先開維運單把事情做掉，工具化另開 Spec／Plan。

單一開發工作單用的上游 skill：using-git-worktrees（照步驟 2 建：有 Orca 的電腦用 `orca worktree create`，位置照 Orca 的專案設定，分支用該單編號，不建狀態檔；這種單沒有核准憑證，但要規格審計留「計畫已核准」、統籌派工後才依規則 31 建 worktree，由單上 `實作角色：` 指定的主線實作者做；hotfix 也由規格審計審過才建，2026-12-23 起比照主線角色，見 elf-team-rule 規則 25）→ 錯誤類先用 systematic-debugging 找出根因 → test-driven-development → verification-before-completion（貼自動測試的證據；有前端畫面變更也只交自動測試結果，不錄影，畫面由試車員試車時錄影與截圖，步驟 6）→ requesting-code-review（推送分支交試車員試車，通過後由試車員開草稿 PR、用交接叫醒 PR 審查審，順序同主線（elf-team-rule 規則 17，Eddie 2026-12-23；`references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）；PR 審查不可用時停下來告訴 Eddie，不自審、不另派審查者代審，做法同步驟 5-1；hotfix 不開對 `dev` 的 PR，改對 `release` 開草稿 PR，Test driver 試車通過且遠端 head 等於受測 SHA 才送審，換 SHA 重新試車，不用 GitHub 合併，順序見 elf-team-rule `references/08-hotfix.md`「發佈順序」）→ receiving-code-review（逐項處理並留言）→ finishing-a-development-branch。不匯出、沒有 ledger：審查結果、決定不修的理由直接留言到該單，審查的 Minor 不擋合併，合併後交試車員確認（步驟 5-1，Eddie 2026-12-19；2026-12-24 起由試車員確認，原為錯誤調查）。改到 skill 的單，另照步驟 3 的 writing-skills 做法先跑壓力情境再改。

## Linear 設定（ELF EXPRESS 團隊，key：E）

| 項目 | 值 |
|---|---|
| Spec 模板 | `Spec 設計規格`（建立時自動帶出子 issue `[Plan]`） |
| 標題 | `[Spec] 主題`、`[Plan] 主題`，兩張同主題；維運單 `[維運] 主題` |
| 階段 label（單選） | `Spec`、`Plan`、`Spec+Plan`（原為小修正單用；2026-12-23 起用在 hotfix 單與版號單，`references/orca-hotfix-version-tickets.md`） |
| 工作類型 label（單選） | `新功能`、`改善`、`錯誤`、`維運`；加在 Spec 或單一工作單，Plan 不加；`稽核` 可另加 |
| 已退役 label | `業務需求`、`自主規劃`，不再使用 |
| 狀態 | 待規劃 → 待辦 → 進行中 → 驗證中 → 已完成；另有 已取消、Duplicate、Triage |
| 父子自動化 | 子 issue 全部完成 → 父 issue 自動關閉；子 issue 全部取消 → 父 issue 自動改為已取消；父 issue 關閉**不會**關子 issue |
| Estimate | Spec、Plan 與 `Spec+Plan` 的單（hotfix 單、版號單）**必填**；維運單選填 |
| GitHub PR 自動化 | 開草稿 PR → 驗證中；開 PR（轉正式）→ 驗證中；PR 合進 `dev` → 驗證中；PR 有審查活動 → 驗證中；合進 `release` → 不動（`release` 分支只覆寫合併這一項，對 `release` 開的草稿 PR 照預設變驗證中）；其他分支合併 → 已完成；PR 可合併、PR 未合併就關閉 → 不動（2026-12-16 讀 Linear 團隊設定頁的實際值）。已導入 dev／release 的 repo，「已完成」在發版完成後於步驟 7 手動設定；還沒導入的 repo 維持 PR merge → 已完成 |

## 生命週期對照

`#` 是階段編號，也是全文引用的名稱（「步驟 2」「步驟 3」）；**執行順序照表列順序**，步驟 3（寫計畫並取得核准）排在步驟 2（建 worktree）之前，步驟 6（貼測試證據）排在步驟 5-1（開草稿 PR、PR 審查）之前。

| # | superpowers | 性質 | Linear 單 | 狀態 | 轉換條件／回寫內容 |
|---|---|---|---|---|---|
| 0 | 開單 | — | 新建 Spec＋子 Plan | 待規劃 | 套模板；負責人、專案、Spec estimate；巡檢 R1–R7 自查；回報編號 |
| 1 | brainstorming | 必經 | Spec | 待規劃 → 進行中 | 先請使用者描述、逐段回放，確認後寫進 Spec；判斷規模；實作者檢查 → 結果補進 Spec；定案留言「規格已定案」 |
| 3 | writing-plans | 必經 | Plan | 待規劃 → 待辦 | Spec 已定案才開始，此時還沒有 worktree；計畫只記決策；寫完 5 項自審、設 Plan estimate 後改待辦；規格審計留言「計畫已核准」後，規格審計先用建立器建核准憑證；誰先 `verify`、何時建樹照 `references/step-2-worktree.md` 第 ② 項（同機統籌先驗、異機實作者先只驗並回報） |
| 2 | using-git-worktrees | 必經 | Plan | — | **計畫已核准、憑證 `verify` 通過、相依確認後才做**；由統籌機器人建好再派工（統籌不在實作者同一台電腦時，實作者先只驗並回報、派工後自己建；hotfix 單與版號單只沿用誰建樹的分工，沒有 Plan 憑證與狀態檔）；分支用 Plan 編號；基線測試留言；提醒在 Orca 連 Plan 單；建狀態檔 |
| 4-1 | executing-plans（Native） | 二擇一 | Plan | 待辦 → 進行中 | 匯出計畫；每個 Task 完成時勾該 Task 的全部步驟，並留言完成摘要與裁決 |
| 4-2 | subagent-driven-development（Subagent-driven） | 二擇一 | Plan | 待辦 → 進行中 | 同上；留言另含該 Task 的審查結論 |
| S1 | test-driven-development | 必經（每個 Task） | Plan | — | 即 Task 的 5 個步驟；executing-plans 規定開工就載入，subagent-driven-development 的實作者照 Task 的步驟做 |
| S2 | systematic-debugging | 按需 | Plan | — | 現象、根因、修法、新測試留言 |
| S3 | dispatching-parallel-agents | 按需 | Plan | — | 只用在彼此獨立的問題調查；同一張 Plan 的實作 Task 不並行；並行清單與整合結果留言 |
| S4 | writing-skills | 必經（新增或修改 skill 的單；修改 `elf-team-rules` 的規範與技能不開單，照「先分流」） | Plan | — | 每個要改的 skill 先跑壓力情境（RED），改完用同一組情境再跑（GREEN）；兩次的結果留言 |
| 6 | verification-before-completion | 必經・保險② | Plan＋Spec | 維持進行中 | 所有 Task 勾完後不手動改狀態；實作者自己跑驗證、貼自動測試的證據，開草稿 PR 之前完成；有前端畫面變更時實作者不錄影、不留「畫面實測」留言，錄影與截圖由試車員試車時做、寫在試車報告（Eddie 2026-12-24）；證據分兩段留言：程式本身的證據合進 `dev` 前必須完成，與 `release` 有關的證據發版完成前補齊；勾 Spec 驗收條件 |
| 5-1 | requesting-code-review | 必經・保險① | Plan | 進行中 → 驗證中（開草稿 PR 時自動；沒有變才手動改） | 推送分支，主線由 Test driver 試車通過後開草稿 PR（依規則 17 選 base，描述只寫本張 Plan 編號）、在 Plan 留言 PR 連結並交 PR 審查，修到草稿通過、必要 CI 全過（實際疊加的先等上游合入、改 base 重核；沒有相依或只等工作完成的不等）後由 PR 審查轉正式並安排最終複審（主線依卡 781；hotfix 依步驟 5 第 8 點，順序見 elf-team-rule `references/08-hotfix.md`「發佈順序」），審查留言含驗收條件逐條對照；PR 審查不可用時停下來告訴 Eddie；結果依嚴重度留言；審查後留言「Rulings I made」總表 |
| 5-2 | receiving-code-review | 必經 | Plan | 維持驗證中 | 逐項處理方式留言；修到通過（4-2 派修正隊友＋範圍重審；4-1 自己修、用測試驗證），每次修完交接回 PR 審查重審（有新提交時先交試車員重做試車，規則 17），同一份 PR 最多退回 5 次，之後由使用者決定；Critical／Important 不能延後；Minor 不擋合併，合併後交試車員確認（Eddie 2026-12-19；2026-12-24 起由試車員） |
| 7 | finishing-a-development-branch | 必經 | Plan →（自動）Spec | 開草稿 PR／開 PR／合進 `dev` → 驗證中（自動）；發版完成 → 已完成（手動）；或 已取消 | 草稿 PR 已在 5-1 開出；最終複審通過後 PR 審查出合併卡，Eddie 合進 `dev` 並實測，合併前不經過規格審計；發版審查出發版卡，Eddie 選「發版」後由發版審查記錄並快轉（規則 39；elf-team-rules 與 elf-team-tools 由統籌審核後合併並發版）；巡檢全規則自查；收尾選項與結果留言；已完成的三個條件見 elf-team-rule 規則 10 |

## 各步驟做法

每一步的完整做法在 `references/step-*.md`，**做到哪一步就先完整讀那一份**；下面每一步只列最不能違反的幾條，不能代替該檔。為什麼：全部放在一個檔時，每次載入都要約 28k token；拆開後只讀用得到的部分。

### 0. 找到或建立工作單

**先看 repo 根目錄有沒有 `openspec/`。** 有就 MUST 在判斷下表的步驟之前讀 `elf-superspec` 的 `SKILL.md`（單一開發工作單、hotfix 也要讀，由它判斷走不走規格層）；之後每一步的規格層動作照它的 `references/openspec-spec-layer.md`。沒有 `openspec/` 時照原流程，回覆也不提規格層。

- **有編號**（如 `E-31`）：用 Linear MCP `RetrieveEntities` 按 Issue 編號讀取，按需選取 `parentIssue`、`subIssues` 及狀態，分頁讀全。是 Spec 就再讀子 issue（label `Plan`）；是 Plan 就先讀父 issue（Spec）。依下表判斷在哪一步，從那裡接續，**不要從頭來**：

  | 看到的狀態 | 現在在 |
  |---|---|
  | Spec 待規劃 | 步驟 1 |
  | Spec 進行中、沒有「規格已定案」留言 | 步驟 1 |
  | Spec 有「規格已定案」、Plan 待規劃 | 步驟 3（先在 Linear 寫計畫；核准後才做步驟 2） |
  | Plan 待辦、沒有「計畫已核准」留言，或最後一則「計畫已修改 vN」之後沒有「計畫已核准 vN」 | 步驟 3（等規格審計，不得開工） |
  | Plan 待辦、已核准、還沒有本 Plan 的 worktree | 步驟 2（建 worktree、分支與狀態檔） |
  | Plan 待辦、已核准、已有 worktree | 步驟 4（開工） |
  | Plan 進行中、還有 Task 沒勾完 | 步驟 4（先讀 ledger，見步驟 4「續跑」） |
  | Plan 進行中、Task 全部勾完 | 步驟 6（貼證據），之後開草稿 PR（步驟 5-1），主線由 Test driver 試車通過後逐張開立 |
  | Plan 驗證中、有「等 E-<最後一張> 開 PR」留言 | 舊流程留言，先核實本張試車、PR、審查與 CI，缺項按規則 17 補齊 |
  | Plan 驗證中、PR 尚未合進 `dev` | 步驟 5（等 PR 審查，或修審查意見）；單上沒有步驟 6 的證據留言時先補步驟 6 |
  | Plan 驗證中、PR 已合進 `dev` | 步驟 7（等發版） |

  Spec 底下有兩張以上 Plan 時，判斷表逐張 Plan 套用：Spec 那幾列看 Spec，Plan 那幾列看自己負責的那張；已定案的 Spec 不因多一張 Plan 而回步驟 1。一個 session 只接一張 Plan（elf-team-rule 規則 31）。例外是 Plan 群組（規則 17）：群組裡任一張 Plan 還沒寫完或還沒核准，全組都算在步驟 3，任何一張都不得開工，已核准的那張也一樣。為什麼：全組一起審，後面的 Plan 才不會寫到一半推翻已經做完的前一張。

  Plan 從開草稿 PR 到發版完成，狀態一直是「驗證中」：開草稿 PR、轉正式、PR 審查、合進 `dev` 都不會改變它，仍照留言紀錄判斷在步驟 5 或 7，不要回步驟 4；狀態與這裡寫的不符時，改回「驗證中」並留言觀察到的變化。

- **新需求**：還沒載入 `elf-superspec` 就先載入，依它分流（新需求、新功能與 OpenSpec 請求先載入 `elf-superspec`；E-xx 續做、維運、發版、清理載入 `elf-linear-superspec`）。分流後要開單時，用 Linear 工具在團隊 `ELF EXPRESS` 套用模板 `Spec 設計規格` 建立 `[Spec] 主題`。確認底下有 `[Plan]` 子 issue（沒有就手動建：套用模板 `Plan 實作計畫`、parent 為此 Spec、label `Plan`、狀態 待規劃），並把子 issue 標題改成 `[Plan] 主題`。
- 建立後立即設定 Spec 的 **estimate**，依目前對需求規模的初估。
- **兩張單都要設負責人（Eddie）與專案**；找不到適合的專案就問使用者，不自行開專案、不留空。
- Spec 加一個**工作類型** label；Plan 只加 `Plan`。
- 不排週期（Cycle 已停用）：「待辦」表示已自審送審；整組核准、憑證有效後交統籌，符合相依、模型與派工條件才開工，先後看優先級；舊單上已有的週期不用清。
- 一件事拆成**兩組以上** Spec＋Plan 時，放在同一個專案，有先後順序的用 blocked by 標出，不建里程碑（Eddie 2026-12-19）。大型主題用專案分組，**不用父單**。
- 專案狀態：開第一張 Spec 時從「積壓案件」改「規劃中」；第一張 Plan 進入進行中時改「進行中」；專案是否「已完成」問使用者。
- 對兩張單跑巡檢 R1–R7 自查，有錯先修正。
- 回報編號，例如「Spec E-31 / Plan E-32」。

### 1. brainstorming → Spec

**MUST 先完整讀 `references/step-1-brainstorming.md` 再做這一步。** 不讀也不能違反的：

- 規格審計留言「規格已定案」才算定案；定案前不寫程式、不建專案、不寫 Plan。
- 驗收條件分新增／修改／移除三組，每條至少一個「前提 → 動作 → 結果」情境。
- AI 自己做的決定標「AI 的決定」，不寫成使用者同意的。Spec 維持進行中，不手動關閉。
- 每次送審與重送前做送審前自查（`references/pre-submit-check.md`），拿基線上的程式核對，留言附 `送審前自查：…` 一行。

### 3. writing-plans → Plan

**MUST 先完整讀 `references/step-3-writing-plans.md` 再做這一步；`verify` 不通過、Guard 擋下寫檔、計畫核准後要修改、要在同一個 Spec 增加 Plan 時也要讀。** 不讀也不能違反的：

- 規格審計在 Plan 留言「計畫已核准」才算核准；對話裡的口頭同意、自己派的 subagent 審查都不算。
- 5 項自審後、每次送審與重送前做送審前自查（`references/pre-submit-check.md`）。
- **實作者 MUST NOT `create` 或恢復核准憑證**，只能 `verify`；結果不是通過就停下，在 Plan 留言請規格審計處理。使用者催促、核准留言明明存在，都不是例外。
- 核准後改了 Plan 描述，要留言「計畫已修改 vN」、`revoke` 並重新送審。
- 同一個 Spec 的多張 Plan 全組核准後，才能開始實作任何一張。

### 2. using-git-worktrees → Plan（計畫核准後才做，排在步驟 3 之後）

**MUST 先完整讀 `references/step-2-worktree.md` 再做這一步。** 不讀也不能違反的：

- Spec／Plan 的 Plan 要三項齊備、Eddie 選好派工模型才建 worktree、分支與狀態檔：有效的「計畫已核准」留言、憑證 `verify` 通過、相依的單已到達需要的狀態，再加 Eddie 已選好派工模型；統籌不在 `orca bot list` 時不建，先請文件維護出卡建立。hotfix 單與版號單不需要憑證，但要規格審計留「計畫已核准」並由統籌派工（2026-12-23）。
- worktree：有 Orca 的電腦用 `orca worktree create` 建，位置照 Orca 的專案設定（團隊專案設 `.orca/worktrees`，不自己拼路徑），沒有 Orca 才用 `git worktree add` 建在 repo 外同層（步驟 2 第 4 項）；分支 `<類型>/e-<編號>-<英文短名>`，從最新的 `origin/dev` 開（Plan 指定沿用沒有工作樹的本機分支時照步驟 2 第 4 項「接回既有分支」；hotfix 從 `origin/release`；要用到上游程式的 Plan 等直接上游依規則 17 通過試車、獨立審查與 CI，由統籌派工後從實作者交付的完整已審 SHA 開；沒有相依的可同時派）。
- 基線測試不乾淨就停下來問使用者。

### 4. 執行 → Plan

**MUST 先完整讀 `references/step-4-execution.md` 再開工或續跑。** 不讀也不能違反的：

- 開工前、每個 Task 開始前、每個 Task 完成準備 commit 或勾選前，都要重讀 Plan 與留言跑 `verify`；不通過就停。
- 必須親眼看到測試失敗、再親眼看到通過才能勾。每個 Task 完成時勾步驟、在 Plan 留言，並把分支推到 `origin`（不 force）。
- 計畫與實際不符時以 Spec 為準自己裁決、記下理由後繼續。MUST 停下來問的：不可逆或破壞性的操作、安全相關的動作、worktree 以外的副作用（合併、推送共用分支、發佈）、計畫壞到每條路都只能猜、需要改規格、git 停止條件（elf-team-rule 規則 13）、基線測試不乾淨、連續 3 次修不好。
- 改簽名、搬移、重構或刪除前，先照 `elf-codegraph` 查影響範圍；第一次交給 PR 審查前，在單上留言「影響範圍」。
- Spec 沒涵蓋的新需求不做，寫進「後續清單」留言，不開新單。看到範圍外的 bug 也不修，交給試車員確認（`references/orca-no-new-tickets.md` 第 4 點）。
- 續跑時先看 ledger 與 `git log`，已完成的 Task 不重派。
- 依檔案清單只載入對應的領域 skill（`references/domain-skills.md`），證據留言寫 `領域 skill：…`。

### 5-1. requesting-code-review（保險①：查品質）

**MUST 先完整讀 `references/step-5-code-review.md` 再做 5-1 與 5-2。** 不讀也不能違反的：

- 主線：步驟 6 的證據已留言、試車通過才開草稿 PR（由試車員開，base 依規則 17，描述只寫 Plan 編號）；hotfix 照規則 25 先對 `release` 開草稿 PR 再試車（elf-team-rule `references/08-hotfix.md`「發佈順序」）。再用 handoff 叫醒 PR 審查；不自審、不另派人代審，PR 審查不可用就停下告訴 Eddie。
- PR 審查用與實作者**不同的模型**；模型相同、或由實作者的 session 自己派出的審查，都不算保險①。
- 任何 AI 都不合併 PR（唯一例外：elf-team-rules 與 elf-team-tools 由統籌審核通過後合併並發版，elf-team-rule 規則 39「elf-team-rules 與 elf-team-tools 例外」）；草稿審查通過後才轉正式，由 PR 審查轉（主線依卡 781；hotfix 依 Linear《流程步驟 5》第 8 點，不能審草稿的 repo 例外見 elf-team-rule `references/08-hotfix.md`「發佈順序」）。
- Critical、Important 不能延後，在原 PR 修好。Minor 先放行、不退回，合併後由 PR 審查交給試車員確認（Eddie 2026-12-24 起，原為錯誤調查）。同一份 PR 最多退回 5 次，之後停下問 Eddie。

### 5-2. receiving-code-review

讀同一份 `references/step-5-code-review.md`。逐項對照程式碼核對、留言處理方式；Critical、Important 一律修好或反駁，不寫進「後續清單」；Minor 不用處理，合併後交試車員確認（Eddie 2026-12-19；2026-12-24 起由試車員）。

### 6. verification-before-completion（保險②：查正確性）

**MUST 先完整讀 `references/step-6-verification.md` 再做這一步，並照 `references/spec-verification.md` 對照 Spec。** 不讀也不能違反的：

- 在開草稿 PR 之前完成；Plan 維持進行中，不手動改狀態。
- 沒有證據（指令、exit code、通過／失敗數）不說完成；測試全綠不等於做完，還要對照 Spec 查完整性、正確性、一致性。
- 有前端畫面變更時實作者只交自動測試的結果，不錄影、不留「畫面實測」留言；實際操作、錄影與截圖由試車員試車時做，預設在 Vercel Sandbox 裡做，Sandbox 做不到的照計畫指定的主機做（Eddie 2026-12-24），用 linear-upload（`node ~/.local/share/elf-team-tools/workflow/elf-linear-superspec/scripts/linear-upload.cjs`；這台電腦沒有 elf-team-tools 的 clone 時，暫用本 skill 的 `scripts/linear-upload.cjs`）上傳成單上的附件、寫在「試車報告」裡（Eddie 2026-12-24：「好，實作者只交自動測試結果」；見 `references/step-6-verification.md`，在哪裡試車見其中「試車在哪裡做」）。
- AI 不在正式環境執行變更。

### 7. finishing-a-development-branch

**MUST 先完整讀 `references/step-7-finishing.md` 再收尾、發版、清理或取消 Plan。** 不讀也不能違反的：

- 開發分支只能走 PR 合進 `dev`，由 Eddie 合併（elf-team-rules 與 elf-team-tools 由統籌審核後合併，規則 39 例外）；巡檢全部規則跑完才告訴 Eddie 可以合併。
- 發版只由發版審查在 Eddie 選「發版」後執行（elf-team-rules 與 elf-team-tools 例外：統籌審核通過後發版，規則 39）；發版完成、規則 10 的三個條件都滿足才改已完成。這兩個 repo 不開單，沒有 Plan 可結，規則 10 的結單與本步驟的清理條件不是它們要照的條件；它們的分支與 worktree 一樣保留，等 Eddie 指定由誰清理哪些（elf-team-rules 根目錄 `AGENTS.md`「Branch workflow」）。
- 發版完成前不刪本單的分支與 worktree；清理只由維運（`Ops`）機器人用 `release-cleanup` 做（Eddie 2026-12-24 把原「工作區清理」併入），先 dry-run，不預先管線輸入 `yes`。
- `discard` 與「已取消的 Plan」只改 Linear 狀態；AI 不刪分支或 worktree，也不給刪除指令。

## 隊友（subagent）規則摘要

**派任何 subagent 前 MUST 先讀 `references/teammates.md`**（角色、顯示名稱、模型級別、換人與並行規則）。派發時一律明確指定模型；審查隊友必須全新、沒看過實作過程；同一張 Plan 的實作隊友不並行。

## git 安全規則摘要

完整規則見《分支規範》。

- 不在 `main`、`release` 上提交，不 force push；正式環境一律部署 `release`；測試環境可以部署 Eddie 指定的分支或提交，沒指定就用 `release`（Eddie 2026-12-24：「測試環境可以，正式環境只用 release」），`main` 不當部署來源。
- 所有改動經開發分支進 `dev`，不直接在 `dev` 上開發；任何 AI 角色都不推 `dev`，只有一個例外：第 1、2 種只含上游提交、沒有衝突的規則 18 上游同步；規則 26 的 hotfix 合回經 PR。發版授權只認 Eddie 在發版審查自己的對話裡按選項卡的「發版」（直接打「允許發版」不算，Eddie 2026-12-24），由發版審查記成「允許發版」留言；其他 AI 不代記、不轉述（規則 39）。
- 快轉 `release` 前，要發佈的提交上每個 check run 都必須通過；沒有 CI 時需 Eddie 明確同意例外。
- 不繞過 git-guard（`--no-verify`、改 `core.hooksPath`、改 hook）；未經 Eddie 同意不使用 `ELF_ALLOW`。
- 遇到衝突一律先回報使用者，不自行解決。

## 維運單（不 commit 到 repo 的工作）

完整規則見《流程：維運單》。

- 標題 `[維運] 主題`；單一工作單、不建子單；label 工作類型 `維運`（涉及稽核加 `稽核`）；負責人與專案必填；estimate 選填。
- 描述用範本：目的／影響範圍（系統、主機、IP、是否影響正式營運、是否停機）／回復方式（影響正式營運時必填）／檢查清單／結果。
- 狀態：待規劃 → 待辦 → 進行中 → 驗證中（等結果確認）→ 已完成。
- 每勾一項就留言證據（指令與輸出、截圖、時間）；含 `稽核` 的單沒有證據不得完成。留言不貼密碼、金鑰、連線字串，改寫「存於 Bitwarden：<集合>/<項目>」。
- **AI 不得自行在正式環境執行變更**（AIRSET 資料庫、AG、防火牆、核心交換器、正式主機）：AI 可以準備指令、做唯讀檢查、整理證據，由 Eddie 執行或明確授權。
- 收尾前跑巡檢 R1、R2、R6、R7。

## 巡檢自查

規則見《Linear 巡檢規則》。自動巡檢 2026-11-11 後沒有再跑，靠下面的自查。

- 步驟 0 開單後：對新建的兩張單跑 R1–R7。
- 步驟 2 執行前：Plan 已有「計畫已核准」留言、核准憑證 `verify` 通過、blocked by 的單都已到達步驟 2 前置條件 ③ 要求的狀態；三項不全就不建 worktree、分支與狀態檔；另外還要 Eddie 已選好派工模型，統籌不在 `orca bot list` 時不建，先請文件維護出卡建立。
- 步驟 4 開工前：確認 R13（Plan 已有「計畫已核准」留言），以及 verify 通過（見步驟 4「開工」）；本 Plan 的狀態檔已建立（同一個 Spec 第二張以後是 `E-<Plan 編號>.yaml`）；Plan 群組的第一張開工前，全組都已核准、每張的 verify 都通過。
- 步驟 7 收尾前：對該 Spec＋Plan 跑全部規則，有錯誤先修正再收尾；實際疊加的 Plan 另確認直接上游已留言 PR 連結，且狀態是驗證中（沒有疊加的不等其他 Plan）（逐張開草稿 PR 時確認，改為已完成由發版審計員做）。適用規格層時，最後一張適用的 Plan 交試車員試車與開草稿 PR 前（步驟 6 內、步驟 5-1 之前，Linear《流程步驟 6》）確認本 Spec 的 change（`e-<Spec 編號>-<名稱>`）已歸檔；別張工作單的活躍 change 不算。
- 維運單收尾前：跑 R1、R2、R6、R7。

## 舊單轉換規則

- **不需要設計的小型程式修正**（明確錯誤修正）：不再走單一工作單（不再開小修正單，Eddie 2026-12-23，卡 771）；要 commit 的走 Spec／Plan，hotfix 照 `references/orca-hotfix-version-tickets.md`（Linear《流程總覽》「先判斷走哪條路」）。
- **不改 repo 的維運工作**：改走維運單，標題改為 `[維運] 主題`。
- **需要設計與實作、尚未動工的舊單**：舊單改名為 `[Spec] 主題`、加 label `Spec`，原描述整理進 Spec 模板章節（原文保留在「背景與限制」）。再建立子 issue `[Plan] 主題`（label `Plan`、parent 為此 Spec）；狀態依規格是否定案設定。
- **已在實作中的舊單**：同上，並把已完成的工作寫進 Plan 且勾選，Plan 狀態照實際進度設定，Spec 維持進行中。
- 不刪除舊單、不改編號；轉換時在舊單留言「已轉為新流程」並附日期。

## 原則

- superpowers 的做法以上游為準；本 skill 只補上游沒有的部分，覆蓋上游的地方都列在「與上游 superpowers 的分工」。發現兩邊矛盾、表上又沒列時，停下來問使用者，不自行挑一邊。
- 實作者審查時只跟 PR 審查對接（Eddie 2026-12-17；做的途中看到範圍外的 bug，照步驟 4 交給試車員確認）：主線（含版號單）交試車員試車、由它開草稿 PR 並叫醒 PR 審查；hotfix 由實作者對 `release` 開草稿 PR 後交試車員試車，試車通過由試車員叫醒 PR 審查（Eddie 2026-12-23，卡 771：「先試車再審」）；不送 handoff 給規格審計；本 skill 寫「在 Plan 留言請規格審計…」的情況，留言後交回統籌，由統籌交給規格審計（Linear《流程步驟 4》）；統籌不在 `orca bot list` 時先請文件維護出卡建立，不直接回報規格審計（`references/orca-handoff.md` 與 `references/orca-handoff-spec.md`）。
- 階段 Guard 擋下寫檔時不繞過：不改用 Bash／PowerShell 寫檔、不為了通過去改狀態檔、不停用或修改 hook；只跑 `verify` 確認核准憑證，不 `create`、不恢復憑證，停下請規格審計處理（多半是核准憑證還沒建立或已失效，由規格審計判斷；其他原因才問使用者）。4-2 的實作隊友回報被 Guard 擋下時也一樣，不換模型、不重派，先跑 `verify`，結果不是通過就請規格審計處理。
- 兩道保險（5-1、6）即使是小任務也不省略；沒有證據不說完成。
- Spec 與 Plan 都必須設定 estimate，未設定不得進入下一步；label `Spec+Plan` 的單（hotfix 單、版號單）也一樣，開單者送審前設好，審計員沒看到就退回（Eddie 2026-12-18）；範圍變動時同步更新。留言中的工時預估不能取代 estimate 欄位。
- 不手動把 Spec 改為已完成，交給自動化關閉；自動化沒關時，依步驟 7 由發版審計員手動設定並留言。Spec 已完成就代表整件事做完。
- 預設一個 Spec 對應一個 Plan；Spec 定案後因工作量大要拆，在同一個 Spec 底下增加 Plan（elf-team-rule 規則 16、17）；要做 Spec「不做的事」或拆出來的是獨立需求，才另開 Spec＋Plan。同一個 Spec 的多張 Plan 是一個群組：全組核准後才實作、疊加分支、主線每張依規則 17 個別試車與開 PR。
- 工作單**最多兩層**（Spec → Plan），Plan 底下不開子工作單，Task 一律是 Plan 描述裡的打勾清單。
- 多個 AI 同時開發（Orca）：照 elf-team-rule 規則 31–36。一個 AI 只負責一個 worktree、一條分支、一張 Plan，兩個 session 不用同一條分支；先在 Plan 留言認領；不切分支、不碰主目錄、不改別人的 Plan；兩張 Plan 會改到同一個檔案時由統籌排先後、在兩張單留言，hotfix 優先，排不出來才問 Eddie（Eddie 2026-12-24：「統籌自己排，排不出來才問你」），實作者發現會撞時交統籌，不自己排；規則 32 的 blocked by 不變。另外：
  - 開始前確認工作目錄就是這張 Plan 的 worktree（`git worktree list` 列得出來、不是主工作樹，分支名稱符合規則 10），不在 Orca 自動建立的 `.ocrca/…` 目錄裡做事（規則 31）。
  - 同批檔案的單用 blocked by 排序；同專案有兩組以上未完成的單時，Spec 定案前照規則 32 寫「## 並行」（`並行：`＋一句 `理由：`），共改檔案列在 Plan「檔案結構」。
  - 別張單只留言，不改它的描述，由負責那張單的 session 更新（規則 33）。
  - 改動共用本機狀態（skillshare 設定與 `skillshare sync`、全域 git 設定、Credential Manager）或刪除、移動共用路徑前，先確認沒有其他 session 在用，並在相關的單留言告知（規則 34、35）。
  - 收尾時清理自己的暫存檔（匯出檔、log、暫存目錄；不含 `.superpowers/sdd/`，它隨 worktree 由 `release-cleanup` 清掉）；worktree 與分支（含 Orca 自動建立、沒用到的 `.ocrca/…` 目錄）列在收尾留言，發版完成前不刪，發版完成、Plan 已完成後才依規則 19 清理（規則 19、36）。
- 狀態變更、裁決（偏離計畫的決定）、審查與驗證結果都要在 Linear 留言，保留完整紀錄，Deloitte 稽核可追溯；裁決隨每個 Task 完成時留言，步驟 5-1 PR 審查後再留一則總表。
- 修改規則時改 Linear 正本，再同步本 skill。新增可檢查的規則時同步加進巡檢規則。

## 待確認

尚未實測或尚未決定的項目在 `references/open-items.md`：模型級別對應的名稱、`EnterWorktree` 的 `path` 參數、沒有 `release` 的 repo 怎麼收尾、延後項目要不要抄進 PR 描述、hotfix 的保險①、handoff 交接的實測狀況、跨機器建立核准憑證。碰到這些情況先讀它；結果不同時以實測為準並更新該檔。
