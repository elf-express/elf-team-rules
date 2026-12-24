# Orca 機器人分工與各角色要讀的檔案

正本是 Linear《流程總覽（給所有 AI）》《隊友規範》《流程步驟 5、6、7》；這裡是執行摘要，衝突時以 Linear 為準。

## Orca 上的名稱（Eddie 2026-12-20）

機器人在 Orca 上一律用英文名稱，交接（`--to "bot:<名稱>"`）、`orca bot chats --bot <名稱>`、`orca automations … --bot <名稱>` 與「缺角色 <角色的英文名稱>」都用它，大小寫與空格照抄，差一個字就找不到人。團隊文件與 Linear 用中文稱呼角色，中文只是說明，對到哪一位看這張表；插件面板依語言顯示中文。為什麼：Orca 每位機器人只有一個名稱，並依建立時的名稱取資料夾名，中文名稱會變成 `bot-2`、`bot-3`；改用英文後，名稱、資料夾與範本都一致。

| 團隊文件的稱呼 | Orca 上的名稱 | 團隊文件的稱呼 | Orca 上的名稱 |
|---|---|---|---|
| 規格草擬 | `Spec drafting` | 試車員（含原「錯誤調查」，Eddie 2026-12-24） | `Test driver` |
| 規格審計 | `Spec auditor` | 試車審計員（停用） | `Test auditor` |
| UIUX 設計師 | `UIUX designer` | 試車實作者（停用） | `Test implementer` |
| 統籌 | `Dispatcher` | 試車 PR 審查（停用） | `Test PR review` |
| 前端實作者 | `Frontend implementer` | 安全性檢查 | `Security check` |
| 後端實作者（含 API，Eddie 2026-12-24） | `Backend implementer` | 資料庫守門員 | `Database gatekeeper` |
| PR 審查 | `PR review` | 錯誤調查（停用，併入試車員） | `Bug investigation` |
| 發版審查 | `Release review` | API 實作者（停用，併入後端實作者） | `API implementer` |
| 文件維護 | `Docs upkeep` | 修復審計員（停用） | `Fix auditor` |
| 維運（含原「工作區清理」，Eddie 2026-12-24） | `Ops` | 修復實作者（停用） | `Fix implementer` |
|  |  | 修復 PR 審查（停用） | `Fix PR review` |

## 先看這裡：只讀自己用得到的

**Orca 機器人只讀自己設定（SOUL）列的檔案**，其他的等做到那一步、或規則指到時才讀，不用先讀完本檔或整份 skill。沒有機器人角色的一般 AI 照 `SKILL.md`。

| 要做什麼 | 讀 `references/` 的 |
|---|---|
| 交接給別的機器人、收到交接、把 item 設成等待中 | `orca-handoff.md` |
| 送審、審核、退回 Spec、Plan、hotfix 單、版號單（「規格草擬與規格審計的交接」） | `orca-handoff-spec.md` |
| 草稿 PR、送 PR 審查、複審、合併卡（「實作者與 PR 審查的交接」「做完之後的順序」） | `orca-handoff-pr.md` |
| hotfix 單與版號單的格式、開單、審、派、做 | `orca-hotfix-version-tickets.md` |
| 小修正單已停用 | `orca-small-fix.md` |
| 派工前選誰寫誰審、照選的寫與審（統籌、實作者、PR 審查） | `orca-dispatch-model.md` |
| 發現範圍外的事、想開單（《流程總覽》鐵則 6） | `orca-no-new-tickets.md` |
| 清理 worktree 與分支（維運（`Ops`）機器人） | `orca-cleanup.md` |
| 排查交接問題、查哪些還沒實測 | `orca-test-records.md` |
| 查某個角色做什麼、有沒有建立、沒建立時怎麼辦 | 本檔「機器人分工」 |

## 機器人分工

機器人的團隊範本在 elf-team-rules 的 `extras/orca-bots/templates/`（10 份；2026-12-24 `workspace-cleanup` 併入 `ops`、`bug-investigation` 併入 `test-driver`，同日停用的七個角色的範本拿掉，Eddie：「另外不需要的角色請一並移除掉」），用 `extras/orca-bots/` 插件套用；在 Orca 是否已建立以 `orca bot list` 為準。**角色一定要先補齊**（Eddie 2026-12-20，Linear《流程總覽》）：不走替代路線。要交接的角色不在 `orca bot list`，就通知文件維護（`Docs upkeep`）`缺角色 <角色的英文名稱> E-<單號>`、停在原地等；建角色的卡一律由文件維護出（插件有範本的，請 Eddie 在 ELF Bot Templates 面板建；沒有範本的，用 `orca bot create --offer` 出建立卡），建好後它回 `<角色的英文名稱> 已建立`，再照原路線交接；Eddie 在卡上選「這張單先不用這個角色」時，它把 Eddie 的原話轉給提出要求的機器人，那位照 Eddie 說的做（沒說怎麼做就回報 Eddie 它改怎麼做），不自己走替代路線；Eddie 選「其他（直接打字）」時，它照 Eddie 寫的做，把原話轉給提出要求的機器人，角色還不在 `orca bot list` 就讓卡留著。文件維護是用 Orca 內建範本建的，它的 SOUL 不在 repo、插件的「全部更新」也不會改到它：每台電腦要自己把「缺角色」的規則改成英文名稱，文字見插件 README「文件維護（Docs upkeep）」。

**試車組與修復組停用，只剩開發主線**（Eddie 2026-12-23，卡 771，決定 3；取代 2026-12-19 的兩組分工與 2026-12-21 的「三組與組主管」）：bug 與 hotfix 都改由主線角色處理（elf-team-rule 規則 25）；同日 Eddie 說「以後沒有小修正單」（卡 771），不再新開小修正單；要 commit 的走 Spec／Plan（Linear《流程總覽》；`references/orca-small-fix.md` 改成停用說明）。試車審計員、試車實作者、試車 PR 審查、修復審計員、修復實作者、修復 PR 審查停用（見下方「停用的角色」），不再交接給它們，也不再請文件維護出卡建立。單上不再寫 `修的組：`，派工只看 `實作角色：`。交接卡住一律找統籌（`references/orca-handoff.md`「交接卡住先找統籌」）；文件維護與錯誤調查不再是組主管。試車員照常工作（2026-12-24 起含原錯誤調查的工作），分工見下方各表。Orca 上的 `Test Team`、`Fix Term` 分組群組與共用群組的成員名單要不要改，待 Eddie 決定（`references/open-items.md`）。

**主線**

主線每張 Plan 的核准版描述必須恰有一行 `實作角色：`，值只能是 `Frontend implementer` 或 `Backend implementer`。例如 `實作角色：Backend implementer`。前端負責介面與用戶端行為；後端負責 HTTP 端點、傳輸模型與契約測試，以及業務邏輯、交易與資料存取（API 由後端做：Eddie 2026-12-24 把原「API 實作者」併入後端實作者，「併入，API 的技能一起搬過去」；Linear《流程步驟 3》）。下文主線的「實作者」指該張 Plan 指定者。角色不是模型，也不決定相依順序。

規格審計送核准前與統籌派工前都要對照 Task 邊界及 `orca bot list`。缺行、重複、未知、混寫或與工作不符就停，統籌將版本及衝突證據退回規格審計，不猜人、不自行拆單或改派。主線派工後需拆單時，實作者停在安全點，將 Plan、版本、原因與證據交回 Dispatcher，由 Dispatcher 暫停全組並退回 Spec auditor，再由 Spec auditor 交 Spec drafting 拆單。依規則 17 重新審核全組。

統籌代答的界線見 `references/orca-handoff.md`「統籌代答」。

| 角色 | 做什麼 | 狀態 |
|---|---|---|
| 規格草擬 | Eddie 提需求時開 Spec＋Plan，寫規格與計畫、送規格審計；小型改善，以及 Eddie 從後續清單挑定的項目（試車員確認過的 bug、Minor），也由它開單，不再開小修正單（Eddie 2026-12-23，卡 771：「以後沒有小修正單」），開 Spec／Plan（Linear《流程總覽》：要 commit 的走 Spec／Plan）；發版審查交來的版號單照 `references/orca-hotfix-version-tickets.md` 開；hotfix 單也由它開：試車員交來重現步驟與根因後開單、送規格審計（Eddie 2026-12-24：「併入，緊急修正單改由 Spec drafting 開」；原本由錯誤調查開）；計畫指定試車環境或網路限制時，送審前通知試車員在指定主機先連一次，結果附在送審留言（`references/step-3-writing-plans.md` 第 5 項，Eddie 2026-12-24）；Eddie 想看時彙整各單的後續清單 | 已建立 |
| 規格審計（原名「審計員」） | 只審規格與計畫，hotfix 單與版號單也由它審（Eddie 2026-12-23；這幾種單沒有憑證）：留「規格已定案」「計畫已核准」、選定執行方式、建核准憑證，核准後交給統籌。**不再發版**（Eddie 2026-12-17）。不寫規格、不審程式、不跑測試 | 已建立 |
| UIUX 設計師 | 需要時畫流程圖或操作畫面 | 已建立 |
| 統籌 | **機器人裡的總負責**（Eddie 2026-12-20）：掌握所有進行中的單，含 hotfix 單與版號單；決定先後；交接卡住與機器人說法不一致都找它（`references/orca-handoff.md`「交接卡住先找統籌」；2026-12-23 試車組、修復組停用後不再有組主管），自己也解決不了才整理成一則告訴 Eddie。不代 Eddie 選合併或發版、不代審計員核准、不判 PR 通過、不寫程式。派工：收到規格審計核准的 Plan（含憑證），`verify` 憑證（異機請實作者先只驗並回報，`references/step-2-worktree.md` 第 ② 項）、依 blocked by 排先後、出「派工模型卡」讓 Eddie 成對選誰寫、誰審（`references/orca-dispatch-model.md`）、依規則 31 安排建樹，在 Plan 留「已派工」後交給 `實作角色：` 指定的實作者；hotfix 單與版號單核准後也由它照單上的 `實作角色：` 派工（取代 2026-12-19 依 `修的組：` 改交試車組、修復組實作者；派工前一樣出派工模型卡，Eddie 2026-12-24，`references/orca-hotfix-version-tickets.md`「派工與開工」）；疊加的後續 Plan 等直接上游交付，依規則 17 從它交付的完整已審 SHA 開出。憑證不過或計畫有誤，交回規格審計。Linear 流程文件、elf-team-rules 與 elf-team-tools 的修改由它審核、合併並發版，不送其他各組審查，不用再經過 Eddie，做完告訴他；這是「不代 Eddie 選合併或發版」的唯一例外，只限 elf-team-rules 與 elf-team-tools，其他 repo 不變（Eddie 2026-12-24，elf-team-tools 同日加入，Linear《隊友規範》統籌列、《開發流程規範》「修改本規範」） | 已建立 |
| 前端、後端實作者（API 由後端實作者做，Eddie 2026-12-24） | 各自在本張 worktree 照計畫做（先寫測試），貼測試證據並交試車員；有畫面變更時只交自動測試的結果，不錄影、不留「畫面實測」留言，畫面的實際操作、錄影與截圖由試車員試車時做（Eddie 2026-12-24：「好，實作者只交自動測試結果」）。依規則 17 試車通過且遠端 head 相符後由試車員開草稿 PR、送 PR 審查；轉正式與最終複審由 PR 審查做（Eddie 2026-12-23，卡 781），實作者收到退回才修（hotfix 也是）。技術文件由前端、後端實作者各自寫自己做的部分（API 的由後端實作者寫），文件維護不代寫（Eddie 2026-12-24：「docs 請放在運帷中他也不參與開發，技術文件應該由前端實作者寫跟後端實作者自己寫在合理」）。hotfix 單與版號單也照單上的 `實作角色：` 由其中一位做（Eddie 2026-12-24，`references/orca-hotfix-version-tickets.md`「派工與開工」）；hotfix 的草稿 PR 對 `release`、由實作者自己開（elf-team-rule 規則 25），開好後一樣先交試車員試車（Eddie 2026-12-23，卡 771：「先試車再審」）。不合併、不發版、不推 `dev` | 已建立 |
| PR 審查 | 步驟 5：草稿審查到通過（能審草稿的 repo；不能審草稿的照 elf-team-rule `references/08-hotfix.md`「發佈順序」），結果回覆送件的試車員；必要 CI 全過（實際疊加的並已改 base 重核；沒有相依或只等工作完成的不等上游合入）、遠端 head 等於已審與試車的 SHA 後自己轉正式、安排獨立的最終複審（主線依卡 781，hotfix 依步驟 5 第 8 點；不拿草稿審查結果當複審，審查模型與所有實作模型不同），轉正式後才觸發的 CI 也通過、複審通過後出合併卡給 Eddie；成功不叫回實作者，只在要修正時退回原實作者，或實際疊加還有下一張時通知上手實作者交下一棒；選「已經完成合併」後確認真的合併了，只通知試車員「E-xxx 已合併」（附合併 SHA；全組合入後由它驗收整份 Spec），不通知發版審查（Linear《流程步驟 5》「Eddie 選 1 之後」第 2 點）。hotfix 與版號單的 PR 也由它審（Eddie 2026-12-23，取代試車 PR 審查、修復 PR 審查）；hotfix 沒有合併卡，最終複審通過直接通知發版審查。留言含驗收條件逐條對照。**主線合併前必經試車員試車與它的獨立審查** | 已建立 |
| 發版審查 | elf-team-rule 規則 39 的發版審計員：收到試車員驗收整份 Spec 通過的通知（hotfix 是 PR 審查複審通過的通知；Linear《流程步驟 7》「發版選項卡」第 1 點）後列出還沒發版的合併、整理發行說明與版號、出發版選項卡；Eddie 選「發版」才記錄並快轉，結這一版包含的單與卡上列出的已上線未結單，通知安全性檢查。elf-team-rules 與 elf-team-tools 這兩個 repo 不由它發版，改由統籌審核、合併並發版（Eddie 2026-12-24） | 已建立 |
| 維運（`Ops`） | 三件事（Eddie 2026-12-24 把原「工作區清理」併入：「另外請將工作區清理跟OPS，合並，兩個人腳色有重復，所以OPS負責工作區清理跟本機還有遠端主機的運維，還有我指定的環境部署」；Linear《隊友規範》維運列）：① 工作區清理：步驟 7 發版後擔任 elf-team-rule 規則 19 的清理實作者，清理統一由它做（原由「工作區清理」機器人做，Eddie 2026-12-16 決定）；發版審查留下發版證據後，Eddie 通知它清才用 `release-cleanup` 清，在 Plan 留言結果並回報 Eddie，平常只列清單回報，見 `references/orca-cleanup.md`；② 主機運維：這台電腦與遠端主機（`~/.config/elf-ops/config.json`）的資源檢查，用 `elf-ops.cjs` 清測試殘留，Eddie 同意的自動清理只涵蓋測試容器、資料卷與沙箱，不涵蓋 worktree 與分支；裝東西、改設定或停掉、移除 `elf-ops.cjs` 以外的東西，要 Eddie 在對話裡點名；`Test driver` 中斷或刪不掉的 Vercel Sandbox，由 `Dispatcher` 交它查清單並刪除（`references/step-6-verification.md`「試車在哪裡做」，Eddie 2026-12-24）；③ 部署 Eddie 指定的環境，沒指定就問：正式環境一律部署 `release`；測試環境可以部署 Eddie 點名的分支或提交，沒點名就用 `release`（Eddie 2026-12-24：「測試環境可以，正式環境只用 release」）；不從 `main` 部署；正式環境照 Linear《流程：維運單》「正式環境的安全規則」（先寫回復方式、Eddie 明確同意）。不發版、不快轉 `release`、不打 tag（發版審查做，規則 39）。Eddie 叫才出場；每 4 小時的 `elf-ops` 排程（Eddie 2026-12-22）與每週清單除外 | 已建立（原本的 `Workspace cleanup` 機器人記憶裡的保留項目維運都已記著，換成維運後由 Eddie 自己刪掉它） |
| 試車員 | ① 主線的試車與整體驗收（Eddie 2026-12-23 重新建立，elf-team-rule 規則 17「疊加分支」(3)、「依序合併與整組發版」(3)）：實作者自測、推送後交來完整 SHA、測試方式與驗收條件，它從自己唯讀的 worktree（建法見 `references/step-2-worktree.md` 第 4 項，停在交來的提交、不留分支）取交來的提交，在哪裡操作照 `references/step-6-verification.md`「試車在哪裡做」，有沒有畫面變更都試車；有畫面的實際操作、錄影並每步截圖（Eddie 2026-12-24），上傳成單上附件、寫在「試車報告」裡，錄影只由它做（Eddie 2026-12-24）；通過後核實遠端 head 等於試車 SHA，開本張的草稿 PR，把試車報告留在 PR、叫醒 PR 審查並回填 PR 連結；失敗直接退原實作者，不開 PR。版號單照同樣順序試車；hotfix 由實作者先對 `release` 開好草稿 PR，它試車通過後叫醒 PR 審查（Eddie 2026-12-23，卡 771）。整個 Spec 的必要 PR 都合入後，對候選 `dev` SHA 驗收整個 Spec，通過交發版審查，失敗交原負責人。2026-12-23 起不再開單（沒有小修正單）。② **確認問題**（Eddie 2026-12-24 把原「錯誤調查」併入：「併入，緊急修正單改由 Spec drafting 開」；Linear《隊友規範》試車員列）：範圍外的 bug、PR 合併後的 Minor（PR 審查交來 `E-<Plan> 請確認 Minor <PR 連結>`）與 Eddie 自己實測發現的問題，它跑測試或實際重現、找出根因，結果回在原 PR；確認是真的寫進該單後續清單，Eddie 挑了才由規格草擬開單（`references/orca-no-new-tickets.md`）。需要緊急修正時，把重現步驟與根因交規格草擬開 hotfix 單（`references/orca-hotfix-version-tickets.md`）。③ **送審前連一次**：計畫指定試車環境或網路限制時，收到 `Spec drafting` 通知後，送審前在指定主機用空服務實際連一次（`references/step-3-writing-plans.md` 第 5 項，Eddie 2026-12-24）。它不開任何單 | 已建立 |

**其他**

| 角色 | 做什麼 | 狀態 |
|---|---|---|
| 安全性檢查 | 發版審查通知新版上線後檢查已上線的程式，只回報 Eddie；Eddie 指定範圍時也查 | 已建立 |
| 文件維護 | 建角色卡一律由它出：收到 `缺角色 <角色的英文名稱> E-<單號>`，出卡請 Eddie 建立（插件有範本的請他在面板建，沒有的用 `orca bot create --offer`），建好回 `<角色的英文名稱> 已建立`，Eddie 選「這張單先不用這個角色」或「其他（直接打字）」就照他的話做、把原話轉給提出要求的機器人（角色還沒建就讓卡留著）；另外比對合併的程式與文件，列出不符的地方。不參與開發，也不代寫技術文件，技術文件由前端、後端實作者自己寫（Eddie 2026-12-24：「docs 請放在運帷中他也不參與開發，技術文件應該由前端實作者寫跟後端實作者自己寫在合理」）。Linear 流程文件、elf-team-rules 與 elf-team-tools 的修改由它跟 Eddie 談好，再交統籌審核（Eddie 2026-12-24，Linear《開發流程規範》「修改本規範」）。2026-12-21 起曾是試車組的組主管，2026-12-23 試車組停用後不再是 | 已建立 |
| 資料庫守門員 | 非必經，Eddie 叫或設計群點名才出場，可主動提疑義，不擋流程（範本 `db-gatekeeper`，Eddie 2026-12-20；Linear《Task Design Team v2》§1 第 3 項）：PostgreSQL 與 SQL Server 都查，先判斷是哪一種；Eddie 授權後在測試資料庫連跑兩次確認冪等、確認沒有刪資料表／欄位／資料、SQL Server 說明對 AG 複寫的影響、寫回復腳本並實測，結果留「資料庫檢查」；不在正式環境執行，不改腳本 | 插件有範本，建好以 `orca bot list` 為準 |
| 維運巡檢員 | 固定檢查項目異常時開維運單，同一異常不重複開；規則內容以 Linear《Linear 巡檢規則》為準：現行到 R16，R10、R11、W9 已停用（W9 因試車組與修復組解散，Eddie 2026-12-23），R13 查 Plan、hotfix 單與版號單（原本「第 3 版要加 W8、W9，R13 也要查小修正單」） | 見《隊友規範》 |
| 實作負責人與隊友 | 實作者的 session 裡：subagent-driven 的控制者（原稱「統籌」，顯示名稱 `E-xx-實作負責人`）與它派的隊友；實作、貼測試證據、回寫 Linear；不開新單 | — |

**停用的角色**（Eddie 2026-12-23，卡 771，決定 3；最後兩列是 Eddie 2026-12-24 併入別的角色）

| 角色 | 原本做什麼 | 現在由誰做 |
|---|---|---|
| 試車審計員（`Test auditor`） | 審試車組的小修正單 | 規格審計 |
| 試車實作者（`Test implementer`） | 做試車組的小修正單與寫了 `修的組：試車組` 的 Plan | 單上 `實作角色：` 指定的主線實作者 |
| 試車 PR 審查（`Test PR review`） | 審試車組的 PR | PR 審查 |
| 修復審計員（`Fix auditor`） | 審修復組的小修正單與 hotfix 單 | 規格審計 |
| 修復實作者（`Fix implementer`） | 做修復組的小修正單、hotfix 與寫了 `修的組：修復組` 的 Plan | 單上 `實作角色：` 指定的主線實作者 |
| 修復 PR 審查（`Fix PR review`） | 審修復組的 PR 與 hotfix 的 PR | PR 審查 |
| 錯誤調查（`Bug investigation`） | 調查 Eddie 回報的問題與實測失敗、確認合併後的 Minor、開 hotfix 單；2026-12-23 起確認結果寫進原單後續清單 | 確認問題：試車員（`Test driver`）；hotfix 單：規格草擬（Eddie 2026-12-24：「併入，緊急修正單改由 Spec drafting 開」） |
| API 實作者（`API implementer`） | 主線 Plan 的 HTTP 端點、傳輸模型與契約測試 | 後端實作者（`Backend implementer`）；它的技能一起搬過去（Eddie 2026-12-24：「併入，API 的技能一起搬過去」） |

停用的角色不再接交接，也不適用「角色一定要先補齊」：不在 `orca bot list` 時不通知文件維護、不請人建立。Orca 上已建立的這幾位要不要刪，由 Eddie 決定。

沒有替代路線：缺哪個角色（停用的除外）就照本節開頭的做法，請文件維護出卡建立（Eddie 2026-12-20）。

修正會動到權限的 bug 一樣寫成 Spec＋Plan 走主線（Eddie 2026-12-19 的「放不下的 bug」）。很急、等不了規格與計畫的資安問題怎麼修，還沒決定（原本列在《流程：暗線》「等 Eddie 決定」，該文件已停用，現行 Linear 文件沒有寫走法）：停下問 Eddie，不自己選路；機密外洩、重大漏洞或資料遺失照 Linear《流程步驟 5》開頭，立即私下告訴 Eddie。

**主線的「審計員」改名為「規格審計」**（Eddie 2026-12-18）：團隊規則與 Linear 文件都用新名稱；2026-12-20 起 Orca 上的名稱改為 `Spec auditor`，交接一律送 `bot:Spec auditor`（見上方「Orca 上的名稱」）。本 skill 單獨寫「審計員」時，2026-12-23 起指規格審計（試車審計員、修復審計員已停用；2026-12-23 以前的紀錄泛指這三位）；發版審計員是另一個角色（發版審查機器人）。核准留言的格式 MUST 維持「規格已定案（YYYY-MM-DD，審計員：<模型>）」與「計畫已核准（YYYY-MM-DD，審計員：<模型>）」，不改成「規格審計：」。為什麼：核准憑證建立器與已經留在單上的核准都靠這串字比對，改了就會全部判成未核准。2026-12-18 以前的紀錄保留當時的名稱。

機器人名稱不能重複：交接是照名稱找人（例：Orca 上兩位都叫 `Spec auditor` 時，先把一個改名或刪掉）。寫程式的和審 PR 的要用不同模型。

**驗證是實作者自己的工作**：步驟 6 的測試證據（含資料庫腳本在測試環境重跑，確認冪等、沒有 DROP）由實作者貼，不等試車員或資料庫守門員，也不可因為它們不在就跳過。
