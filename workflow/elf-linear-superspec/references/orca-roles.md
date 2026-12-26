# Orca 機器人分工與各角色要讀的檔案

正本是 Linear《流程總覽（給所有 AI）》《隊友規範》《流程步驟 5、6、7》；這裡是執行摘要，衝突時以 Linear 為準。

## Orca 上的名稱

機器人在 Orca 上一律用英文名稱，交接（`--to "bot:<名稱>"`）、`orca bot chats --bot <名稱>`、`orca automations … --bot <名稱>` 與「缺角色 <角色的英文名稱>」都用它，大小寫與空格照抄，差一個字就找不到人。團隊文件與 Linear 用中文稱呼角色，中文只是說明，對到哪一位看這張表；插件面板依語言顯示中文。為什麼：Orca 依建立時的名稱取資料夾名，中文名稱會變成 `bot-2`、`bot-3`。

| 團隊文件的稱呼 | Orca 上的名稱 | 團隊文件的稱呼 | Orca 上的名稱 |
|---|---|---|---|
| 規格草擬 | `Spec drafting` | 試車員（含原「錯誤調查」） | `Test driver` |
| 規格審計 | `Spec auditor` | 試車審計員（停用） | `Test auditor` |
| UIUX 設計師 | `UIUX designer` | 試車實作者（停用） | `Test implementer` |
| 統籌 | `Dispatcher` | 試車 PR 審查（停用） | `Test PR review` |
| 前端實作者 | `Frontend implementer` | 安全性檢查 | `Security check` |
| 後端實作者（含 API） | `Backend implementer` | 資料庫守門員 | `Database gatekeeper` |
| PR 審查 | `PR review` | 錯誤調查（停用，併入試車員） | `Bug investigation` |
| 發版審查 | `Release review` | API 實作者（停用，併入後端實作者） | `API implementer` |
| 文件維護 | `Docs upkeep` | 修復審計員（停用） | `Fix auditor` |
| 維運（含原「工作區清理」） | `Ops` | 修復實作者（停用） | `Fix implementer` |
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

機器人的團隊範本在 elf-team-tools 的 `extras/orca-bots/templates/`（13 份，含前端、後端實作者與文件維護；elf-team-rules 原本的舊副本 `extras/orca-bots/` 在 v1.54.2 之後已刪除），用該 repo 的 `extras/orca-bots/` 插件套用；在 Orca 是否已建立以 `orca bot list` 為準。

**角色一定要先補齊**（Linear《流程總覽》）：不走替代路線。要交接的角色不在 `orca bot list`，就通知文件維護（`Docs upkeep`）`缺角色 <角色的英文名稱> E-<單號>`、停在原地等。建角色的卡一律由文件維護出：插件有範本的，請 Eddie 在 ELF Bot Templates 面板建；沒有範本的，用 `orca bot create --offer` 出建立卡。建好後它回 `<角色的英文名稱> 已建立`，再照原路線交接。

Eddie 在卡上選「這張單先不用這個角色」時，文件維護把 Eddie 的原話轉給提出要求的機器人，那位照 Eddie 說的做（沒說怎麼做就回報 Eddie 它改怎麼做），不自己走替代路線。Eddie 選「其他（直接打字）」時，文件維護照 Eddie 寫的做，把原話轉給提出要求的機器人，角色還不在 `orca bot list` 就讓卡留著。文件維護的範本在 elf-team-tools 的 `extras/orca-bots/templates/docs-upkeep/`，和其他角色一樣用插件套用。

**試車組與修復組停用，只剩開發主線**：bug 與 hotfix 都改由主線角色處理（elf-team-rule 規則 25）。不再新開小修正單（Eddie：「以後沒有小修正單」），要 commit 的走 Spec／Plan（Linear《流程總覽》；`references/orca-small-fix.md` 是停用說明）。

試車審計員、試車實作者、試車 PR 審查、修復審計員、修復實作者、修復 PR 審查停用（見下方「停用的角色」），不再交接給它們，也不再請文件維護出卡建立。單上不再寫 `修的組：`，派工只看 `實作角色：`。交接卡住一律找統籌（`references/orca-handoff.md`「交接卡住先找統籌」），沒有組主管。試車員照常工作，也做原錯誤調查的工作，分工見下方各表。Orca 上只用一個群組 `elf-team`，其他群組不再使用（Eddie 2026-12-25，`references/orca-handoff.md`「群組對話只能交給同群組的成員」）。

**主線**

每張 Plan、hotfix 單與版號單只屬於一類、只指定一位實作者（正本 Linear《流程步驟 3》第 1 項）：描述恰有一行 `實作角色：`，前端（介面與用戶端行為）填 `Frontend implementer`；後端（HTTP 端點、業務邏輯、交易、使用實體的查詢與服務、API 契約；原「API 實作者」已併入）填 `Backend implementer`；DB（資料表、欄位、索引、約束、遷移腳本、資料搬移與它們的測試；定義資料表、欄位、索引的 CodeFirst 實體類別也算 DB）填 `Database gatekeeper`。專案設定（CI／發版 workflow 與腳本、Dockerfile 與 compose、部署用的伺服器設定檔、相依套件與鎖定檔的整體升級、`.gitignore`、`BRANCHING.md` 這類 repo 規範檔）算後端，填 `Backend implementer`；整個 repo 都是前端的專案算前端，填 `Frontend implementer`（Eddie 2026-12-25 選「後端實作者；純前端的專案由前端實作者做」；括號裡的清單與以下三點是我們寫的做法）。只為某個 Task 順手改到的設定（例如前端 Task 要加一個前端套件）跟著那個 Task 走，不另外拆 Plan；版號單就是專案設定，照這一條填角色；已核准或已開工的單不回頭改角色。技術文件照舊由做那部分的人寫；`elf-team-rules`、`elf-team-tools` 不開單，不適用。Spec 牽連幾類就至少開幾張 Plan，同一類 Task 超過 5 個時再拆成多張、實作角色相同（elf-team-rule 規則 16）；整合測試跟著它驗證的那一類走；相依通常是 DB → 後端 → 前端。規格草擬送審前、規格審計核准前、統籌派工前都核對 `實作角色：` 與 Task 內容一致，不符就退回，不猜、不派。下文主線的「實作者」指該張 Plan 指定者。角色不是模型，也不決定相依順序。

規格審計送核准前與統籌派工前都要對照 Task 邊界及 `orca bot list`。缺行、重複、未知、混寫或與工作不符就停，統籌將版本及衝突證據退回規格審計，不猜人、不自行拆單或改派。主線派工後需拆單時，實作者停在安全點，將 Plan、版本、原因與證據交回 Dispatcher，由 Dispatcher 暫停全組並退回 Spec auditor，再由 Spec auditor 交 Spec drafting 拆單。依規則 17 重新審核全組。

統籌代答的界線見 `references/orca-handoff.md`「統籌代答」。

| 角色 | 做什麼 | 狀態 |
|---|---|---|
| 規格草擬 | Eddie 提需求時開 Spec＋Plan，寫規格與計畫、送規格審計；小型改善，以及 Eddie 從後續清單挑定的項目（試車員確認過的 bug、Minor），也由它開 Spec／Plan，不開小修正單（Linear《流程總覽》：要 commit 的走 Spec／Plan）；發版審查交來的版號單照 `references/orca-hotfix-version-tickets.md` 開；hotfix 單也由它開：試車員交來重現步驟與根因後開單、送規格審計；計畫指定試車環境或網路限制時，送審前通知試車員在指定主機先連一次，結果附在送審留言（`references/step-3-writing-plans.md` 第 5 項）；Eddie 想看時彙整各單的後續清單 | 已建立 |
| 規格審計（原名「審計員」） | 只審規格與計畫，hotfix 單與版號單也由它審（這幾種單沒有憑證）：留「規格已定案」「計畫已核准」、選定執行方式、建核准憑證，核准後交給統籌。**不再發版**。不寫規格、不審程式、不跑測試 | 已建立 |
| UIUX 設計師 | 規格草擬需要時叫，Eddie 也可以直接交辦：畫流程圖或操作畫面 | 已建立 |
| 統籌 | **機器人裡的總負責**：掌握所有進行中的單，含 hotfix 單與版號單；決定先後；交接卡住與機器人說法不一致都找它（`references/orca-handoff.md`「交接卡住先找統籌」），自己也解決不了才整理成一則告訴 Eddie。不代 Eddie 選合併或發版、不代審計員核准、不判 PR 通過、不寫程式。派工：收到規格審計核准的 Plan（含憑證），`verify` 憑證（異機請實作者先只驗並回報，`references/step-2-worktree.md` 第 ② 項）、依 blocked by 排先後、照難度套固定組合定誰寫、誰審，只有模型相同、不能用或 Eddie 只指定一半時才出「派工模型卡」讓 Eddie 成對選（`references/orca-dispatch-model.md`）、依規則 31 安排建樹，在 Plan 留「已派工」後交給 `實作角色：` 指定的實作者；hotfix 單與版號單核准後也由它照單上的 `實作角色：` 派工，模型照同一套定（`references/orca-hotfix-version-tickets.md`「派工與開工」）；疊加的後續 Plan 等直接上游交付，依規則 17 從它交付的完整已審 SHA 開出。收到 PR 審查的「E-<先> 已合併，E-<後> 在等」時，自己核對 `origin/dev` 已含那個合併提交再放行：還沒派工的照原流程派工，已派工、在等順序的送 `E-<後> 已處理：可以繼續`（`references/orca-handoff-pr.md`「別張單在等這次合併」）。要第一步證據時只要回報、不叫 worker 停；放出共用測試主機時寫明這一批的時間上限與失敗上限；一台遠端主機一次最多放三張單，放下一張前先讀一次主機的大小、可用記憶體與負載，沙盒明寫記憶體上限；遠端主機資源不夠時自己讀一次，出卡告訴 Eddie，不自己開 VM（`references/step-4-execution.md`「不閒等」）。憑證不過或計畫有誤，交回規格審計。Linear 流程文件、elf-team-rules 與 elf-team-tools 的修改由它審核、合併並發版，不送其他各組審查，不用再經過 Eddie，做完告訴他；這是「不代 Eddie 選合併或發版」的唯一例外，只限 elf-team-rules 與 elf-team-tools，其他 repo 不變（Linear《隊友規範》統籌列、《開發流程規範》「修改本規範」） | 已建立 |
| 前端、後端實作者（API 由後端實作者做；DB 的 Plan 由資料庫守門員照這一列做） | 各自在本張 worktree 照計畫做（先寫測試），首步只回報不停、等主機時先做不用主機的事（`references/step-4-execution.md`「不閒等」），貼測試證據並回報統籌；有畫面變更時只交自動測試的結果，不錄影、不留「畫面實測」留言，畫面的實際操作、錄影與截圖由試車員試車時做。Plan 群組：推送後自己開草稿 PR、送 PR 審查，不個別試車，要試車才驗得到的驗收條件列為「待整組試車」；整組試車沒過、退回到自己這張時開關聯修正 PR。單張：交試車員（從自己的對話或共用群組，二擇一，`references/orca-handoff.md`「群組對話只能交給同群組的成員」），試車通過且遠端 head 相符後由試車員開草稿 PR、送 PR 審查（規則 17）；轉正式與最終複審由 PR 審查做，實作者收到退回才修（hotfix 也是）。技術文件由前端、後端實作者各自寫自己做的部分（API 的由後端實作者寫），文件維護不代寫。hotfix 單與版號單也照單上的 `實作角色：` 由其中一位做（`references/orca-hotfix-version-tickets.md`「派工與開工」）；hotfix 的草稿 PR 對 `release`、由實作者自己開（elf-team-rule 規則 25），開好後一樣先交試車員試車（先試車再審）。不合併、不發版、不推 `dev` | 已建立 |
| PR 審查 | 步驟 5：草稿審查到通過（能審草稿的 repo；不能審草稿的照 elf-team-rule `references/08-hotfix.md`「發佈順序」），結果回覆送件者（單張是試車員，Plan 群組是實作者）；Plan 群組的 PR 沒有試車報告不退回，改核對要試車才驗得到的條件已列為「待整組試車」；必要 CI 全過（實際疊加的並已改 base 重核；沒有相依或只等工作完成的不等上游合入）、遠端 head 等於已審的 SHA（單張也等於試車 SHA）後自己轉正式、安排獨立的最終複審（hotfix 依步驟 5 第 8 點；不拿草稿審查結果當複審，審查模型與所有實作模型不同），轉正式後才觸發的 CI 也通過、複審通過後出合併卡給 Eddie；成功不叫回實作者，只在要修正時退回原實作者；單張逐條對照整份 Spec；選「已經完成合併」後確認真的合併了，Plan 群組在全組必要 PR 都已合入後通知試車員整組試車，單張直接通知發版審查（還有別張沒合入就不通知；不送試車員「已合併」），有別張單在等這次合併時才多通知統籌一次（`references/orca-handoff-pr.md`「別張單在等這次合併」；Linear《流程步驟 5》「Eddie 選 1 之後」第 2 點）。hotfix 與版號單的 PR 也由它審；hotfix 沒有合併卡，最終複審通過直接通知發版審查。留言含驗收條件逐條對照。**主線合併前必經它的獨立審查（單張另要先試車）；Plan 群組在全組合入後整組試車** | 已建立 |
| 發版審查 | elf-team-rule 規則 39 的發版審計員：收到試車員「整組試車通過」的通知（必要 PR 全部合入、有整組試車通過的報告與 PR 審查結論；單張是 PR 審查「全組已合入」的通知、看開 PR 前的試車報告；hotfix 是 PR 審查複審通過的通知；沒有這份試車報告不出卡；Linear《流程步驟 7》「發版選項卡」第 1 點）後列出還沒發版的合併、整理發行說明與版號、出發版選項卡；Eddie 選「發版」才記錄並快轉，結這一版包含的單與卡上列出的已上線未結單，通知安全性檢查；發版實際發生後也由自動化「發版後已上線未結單檢查（W10）」喚醒跑「已上線未結單」檢查並出補結卡（Linear《Linear 巡檢規則》W10，不自動改狀態；接線狀態見 elf-team-rule `references/open-items.md` 第 10 項，Eddie 2026-12-26 item 1616：「不寫，把三條發版路徑接完」，不寫人工備援）。elf-team-rules 與 elf-team-tools 這兩個 repo 不由它發版，改由統籌審核、合併並發版 | 已建立 |
| 維運（`Ops`） | 四件事（原「工作區清理」與「維運巡檢員」已併入；Linear《隊友規範》維運列）：① 工作區清理：步驟 7 發版後擔任 elf-team-rule 規則 19 的清理實作者，清理統一由它做；發版審查留下發版證據後，Eddie 通知它清才用 `release-cleanup` 清，在 Plan 留言結果並回報 Eddie，平常只列清單回報，見 `references/orca-cleanup.md`；② 主機運維：這台電腦與遠端主機（`~/.config/elf-ops/config.json`）的資源檢查，用 `elf-ops.cjs` 清測試殘留，Eddie 同意的自動清理只涵蓋測試容器、資料卷與沙箱，不涵蓋 worktree 與分支；所有機器人的對話閒置超過 6 小時就關、每 4 小時自動關一次（Eddie 2026-12-26），Home 對話與群組不關，關掉的可以再打開（`orca bot chats open <id>`），這個同意只涵蓋關對話；裝東西、改設定或停掉、移除 `elf-ops.cjs` 以外的東西，要 Eddie 在對話裡點名；`Test driver` 中斷或刪不掉的 Vercel Sandbox，由 `Dispatcher` 交它查清單並刪除（`references/step-6-verification.md`「試車在哪裡做」）；Coolify 主機上 `bot-previews` 專案裡 delete 刪不掉的殘留預覽和它們用過的映像，由建立預覽的機器人直接交它，它確認沒有人在用後清掉，不必 Eddie 點名（Eddie 2026-12-25）；其他東西仍要點名；③ 部署 Eddie 指定的環境，沒指定就問：正式環境一律部署 `release`；測試環境可以部署 Eddie 點名的分支或提交，沒點名就用 `release`；不從 `main` 部署；正式環境照 Linear《流程：維運單》「正式環境的安全規則」（先寫回復方式、Eddie 明確同意）。不發版、不快轉 `release`、不打 tag（發版審查做，規則 39）；④ 維運單：開單並做（Eddie 交代的，或固定檢查項目異常時，同一異常不重複開；原「維運巡檢員」的工作，規則內容以 Linear《Linear 巡檢規則》為準），正式環境每次都要 Eddie 同意（Linear《流程：維運單》「正式環境的安全規則」）。Eddie 叫才出場；每 4 小時的 `elf-ops` 排程、每 4 小時關閒置對話、每週清單與固定檢查項目異常時開的維運單除外 | 已建立 |
| 試車員 | ① 主線的試車（elf-team-rule 規則 17「疊加分支」、「依序合併與整組發版」(3)）：從自己唯讀的 worktree（建法見 `references/step-2-worktree.md` 第 4 項，停在要試的提交、不留分支）取提交，在哪裡操作照 `references/step-6-verification.md`「試車在哪裡做」，有沒有畫面變更都試車；有畫面的實際操作、錄影並每步截圖，上傳成單上附件、寫在「試車報告」裡，錄影只由它做。**Plan 群組**：不試單張；PR 審查交來 `E-<Spec> 請整組試車 <SHA>` 後，核對各張合併提交都在那個 `origin/dev` SHA 裡，連整份 Spec 的驗收條件試一次、報告逐條列出，DB 的腳本再跑一次；通過就勾各張「待整組試車」的條件並通知發版審查，沒過退出問題那張的原實作者（說不出是哪一張交統籌），修正 PR 合入後只重試受影響的部分。**單張**（只有一張 Plan 的 Spec、版號單）：實作者自測、推送後交來完整 SHA、測試方式與驗收條件，連單上全部驗收條件一起試；通過後核實遠端 head 等於試車 SHA，開本張的草稿 PR，把試車報告留在 PR、叫醒 PR 審查並回填 PR 連結；失敗直接退原實作者，不開 PR；DB 的單先在自己建的臨時測試資料庫跑過腳本與回復腳本。hotfix 由實作者先對 `release` 開好草稿 PR，它試車通過後叫醒 PR 審查。兩種都是試過之後不再另外驗收（`references/step-6-verification.md`「DB 腳本」）。② **確認問題**（原「錯誤調查」已併入；Linear《隊友規範》試車員列）：範圍外的 bug、PR 合併後的 Minor（PR 審查交來 `E-<Plan> 請確認 Minor <PR 連結>`）與 Eddie 自己實測發現的問題，它跑測試或實際重現、找出根因，結果回在原 PR；確認是真的寫進該單後續清單，Eddie 挑了才由規格草擬開單（`references/orca-no-new-tickets.md`）。正式版的錯誤查出根因後出卡請 Eddie 選緊急或不急，選緊急才把重現步驟與根因交規格草擬開 hotfix 單（Linear《流程總覽》「先判斷走哪條路」，`references/orca-hotfix-version-tickets.md`）。③ **送審前連一次**：計畫指定試車環境或網路限制時，收到 `Spec drafting` 通知後，送審前在指定主機用空服務實際連一次（`references/step-3-writing-plans.md` 第 5 項）。它不開任何單 | 已建立 |

**其他**

| 角色 | 做什麼 | 狀態 |
|---|---|---|
| 安全性檢查 | 發版審查通知新版上線後檢查已上線的程式，只回報 Eddie；Eddie 指定範圍時也查 | 已建立 |
| 文件維護 | 建角色卡一律由它出：收到 `缺角色 <角色的英文名稱> E-<單號>`，出卡請 Eddie 建立（插件有範本的請他在面板建，沒有的用 `orca bot create --offer`），建好回 `<角色的英文名稱> 已建立`，Eddie 選「這張單先不用這個角色」或「其他（直接打字）」就照他的話做、把原話轉給提出要求的機器人（角色還沒建就讓卡留著）；另外比對合併的程式與文件，列出不符的地方。不參與開發，也不代寫技術文件，技術文件由前端、後端實作者自己寫。Linear 流程文件、elf-team-rules 與 elf-team-tools 的修改由它跟 Eddie 談好，再交統籌審核（Linear《開發流程規範》「修改本規範」） | 已建立 |
| 資料庫守門員 | 兩件事：① DB 的 Plan 的實作者，做法同前端、後端實作者（上一列）；沒有回復腳本不能交件；Plan 群組開 PR 前自己在臨時資料庫跑過腳本與回復腳本並留證據，單張交試車員時附上腳本、回復腳本、怎麼建到基線、怎樣算過（`references/step-6-verification.md`「DB 腳本」）；自己寫的腳本自己檢查只算自測，不算獨立審查。② 檢查：非必經，Eddie 叫或設計階段點名才出場，可主動提疑義，不擋流程（範本 `db-gatekeeper`；Linear《Task Design Team v2》§1 第 3 項）：PostgreSQL 與 SQL Server 都查，先判斷是哪一種；Eddie 授權後在測試資料庫連跑兩次確認冪等、確認沒有刪資料表／欄位／資料、SQL Server 說明對 AG 複寫的影響、寫回復腳本並實測，結果留「資料庫檢查」；檢查別人的腳本時不改腳本、不推分支。兩件事都不在正式環境或 AG 複本執行，已存在的資料庫每次都要 Eddie 授權（自己建的臨時測試資料庫不必問），派工不等於授權 | 插件有範本，建好以 `orca bot list` 為準 |
| 維運巡檢員 | 不另設機器人，工作由 `Ops` 做（上面維運列 ④）：固定檢查項目異常時開維運單，同一異常不重複開；規則內容以 Linear《Linear 巡檢規則》為準：現行到 R17，R10、R11、W9 已停用，R13 查 Plan、hotfix 單與版號單 | 併入 `Ops` |
| 實作負責人與隊友 | 實作者的 session 裡：subagent-driven 的控制者（原稱「統籌」，顯示名稱 `E-xx-實作負責人`）與它派的隊友；實作、貼測試證據、回寫 Linear；不開新單 | — |

**停用的角色**（最後兩列是併入別的角色）

| 角色 | 原本做什麼 | 現在由誰做 |
|---|---|---|
| 試車審計員（`Test auditor`） | 審試車組的小修正單 | 規格審計 |
| 試車實作者（`Test implementer`） | 做試車組的小修正單與寫了 `修的組：試車組` 的 Plan | 單上 `實作角色：` 指定的主線實作者 |
| 試車 PR 審查（`Test PR review`） | 審試車組的 PR | PR 審查 |
| 修復審計員（`Fix auditor`） | 審修復組的小修正單與 hotfix 單 | 規格審計 |
| 修復實作者（`Fix implementer`） | 做修復組的小修正單、hotfix 與寫了 `修的組：修復組` 的 Plan | 單上 `實作角色：` 指定的主線實作者 |
| 修復 PR 審查（`Fix PR review`） | 審修復組的 PR 與 hotfix 的 PR | PR 審查 |
| 錯誤調查（`Bug investigation`） | 調查 Eddie 回報的問題與實測失敗、確認合併後的 Minor、開 hotfix 單 | 確認問題：試車員（`Test driver`）；hotfix 單：規格草擬 |
| API 實作者（`API implementer`） | 主線 Plan 的 HTTP 端點、傳輸模型與契約測試 | 後端實作者（`Backend implementer`）；它的技能一起搬過去 |

停用的角色不再接交接，也不適用「角色一定要先補齊」：不在 `orca bot list` 時不通知文件維護、不請人建立。Orca 上已建立的這幾位要不要刪，由 Eddie 決定。

沒有替代路線：缺哪個角色（停用的除外）就照本節開頭的做法，請文件維護出卡建立。

修正會動到權限的 bug 一樣寫成 Spec＋Plan 走主線。很急、等不了規格與計畫的資安問題怎麼修，還沒決定（現行 Linear 文件沒有寫走法）：停下問 Eddie，不自己選路；機密外洩、重大漏洞或資料遺失照 Linear《流程步驟 5》開頭，立即私下告訴 Eddie。

**主線的「審計員」改名為「規格審計」**：團隊規則與 Linear 文件都用新名稱；Orca 上的名稱是 `Spec auditor`，交接一律送 `bot:Spec auditor`（見上方「Orca 上的名稱」）。本 skill 單獨寫「審計員」時指規格審計（舊紀錄可能泛指已停用的試車審計員、修復審計員）；發版審計員是另一個角色（發版審查機器人）。核准留言的格式 MUST 維持「規格已定案（YYYY-MM-DD，審計員：<模型>）」與「計畫已核准（YYYY-MM-DD，審計員：<模型>）」，不改成「規格審計：」。為什麼：核准憑證建立器與已經留在單上的核准都靠這串字比對，改了就會全部判成未核准。舊紀錄保留當時的名稱。

機器人名稱不能重複：交接是照名稱找人（例：Orca 上兩位都叫 `Spec auditor` 時，先把一個改名或刪掉）。寫程式的和審 PR 的要用不同模型。

**驗證是實作者自己的工作**：步驟 6 的測試證據（含資料庫腳本在測試環境重跑，確認冪等、沒有 DROP）由實作者貼，不等試車員或資料庫守門員，也不可因為它們不在就跳過。
