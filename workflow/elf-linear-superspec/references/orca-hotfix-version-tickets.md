# hotfix 單與版號單

（規則以 elf-team-rules 與 elf-team-tools 為準，Linear 只描述過程，兩邊不一致時以這兩個 repo 為準，Eddie 2026-12-28。）

（**新單一律開在 YouTrack**，Eddie 2026-12-31：本檔寫「開單」的地方，新單照 `elf-superspec` 的 `references/standard-flow.md`「新單入口」經各自的開單卡（一般需求由規格草擬出、維運由 `Ops` 出），Eddie 明確選了「在 YouTrack 建立工作單」才建；MUST NOT 在 Linear 開新單，替仍在 Linear 的舊單開的也一樣，專案尚未配置 YouTrack 時停下請示 Eddie。寫「Linear」的地方，新單讀成同一個 YouTrack 專案；仍在 Linear 的舊單照原文做到結案。）
新的 hotfix 單與版號單在 YouTrack 用什麼模板、標題與 label，照該專案實際設定，還沒核實（`standard-flow.md`「待確認」第 1 項），核實前停下告訴 Eddie。

hotfix 單只用在正式版出問題；版號單是發版前補版號。兩種都是一張單合寫規格與計畫，沒有核准憑證。

hotfix 改到畫面時，先照 `elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」，Eddie 同意後才送審、派工、開發。

## 兩種單共通的格式

- 套模板「單一開發工作單」，一張單合寫規格與計畫；標題、階段 label `Spec+Plan` 與工作類型沿用原小修正單的寫法（`[修正] 主題`；`錯誤` 或 `改善`）；開單時「待規劃」，規格審計核准後改「待辦」；分支用本單編號；不建狀態檔，沒有核准憑證。這是沿用的格式，標題與 label 要不要另訂名稱，待確認（`references/open-items.md` 第 15 項）。
- **開單時就設 estimate**：MUST 由開單者在送審前設好；留言裡的工時預估不能取代。規格審計審的時候核對有沒有設，沒設就是 must-fix、退回開單者，不代設。範圍變動時由實作者同步更新。為什麼：沒人核對時，單可以一路核准、開工、開草稿 PR 都沒有 estimate。
- **單上寫一行 `實作角色：`**（統籌照這一行派工，見下面「派工與開工」）：只屬於一類、一位實作者，規則同主線 Plan（`references/orca-roles.md`「主線」）；牽連兩類以上就不是 hotfix 單或版號單。
- **規格部分與計畫部分**：問題、證據（錯誤要有重現步驟或會失敗的測試、它的輸出與根因，見 `references/test-evidence.md`；只有不影響程式行為的文字問題可以只寫檔案行號、影響與根因）、不做的事、可檢查的驗收條件是規格部分；「修正方式」是計畫部分。
- **先審再開工**：開單者先做 `references/pre-submit-check.md` 的送審前自查（標「計畫」的項目對照計畫部分），送規格審計（`Spec auditor`；不在 `orca bot list` 時先請文件維護出卡建立，不代審）。送審、退回（最多 5 次）、重送的留言與 subject 沿用 `references/orca-handoff-spec.md` 表中原本給小修正單的各列（`送審：小修正`、`重送：小修正`、`計畫退回（…）`），字樣怎麼處理待 Eddie 決定（`references/open-items.md` 第 15 項）。每項退回的寫法照 `references/orca-handoff-spec.md`「每項退回寫四件事」；哪些退件、哪些列在 `帶進實作：` 下照 `references/orca-handoff-spec.md`「審 Plan 分兩級」。規格審計審 `實作角色：` 一行、規格部分與計畫部分（檔案、函式、指令在基線上真的存在，改的是原因不是症狀），通過留「計畫已核准（YYYY-MM-DD，審計員：<模型>）」、改「待辦」，交統籌派工：`E-<n> hotfix 已核准，請派工`（版號單：`E-<n> 小修正已核准，請派工`）。開單時或做到一半發現不是簡單的修復（要選方案、牽連兩類以上或超過 5 個 Task；hotfix 單：Eddie 2026-12-25「hotfix 也一起改成 5 個 Task」；版號單用同一個數字是我們定的）：規格草擬、規格審計或實作者誰發現誰就停，交回規格草擬；規格草擬告訴 Eddie `dev` 上哪些沒測完的內容會一起發版，再照標準流程開單（`references/orca-handoff-spec.md`「hotfix 不是簡單的修復」）。
- **派工與開工**（Eddie 2026-12-24：「兩種都一樣，派工前請我選模型」；2026-12-25 改為照難度固定，item 1257）：統籌照單上的 `實作角色：` 交給那位主線實作者；派工前 MUST 和主線 Plan 一樣照難度套固定組合定寫與審的模型，只有三種情況那一張才出「派工模型卡」、Eddie 還沒選就不派（`references/orca-dispatch-model.md`）；派工時在單上留「已派工」，含「實作模型：」「審查模型：」兩行；worktree 照 elf-team-rule 規則 31 建（同一台電腦由統籌建，不在同一台由實作者建），建法見 `references/step-2-worktree.md` 第 4 項。實作者收到派工才開工。計劃與實際不符時，實作者直接交規格草擬（`references/orca-handoff-spec.md`「計劃與實際不符」）。
- 兩道保險不省略：實作者貼測試證據與「影響範圍」留言（`references/step-6-verification.md` 第 3 項）。試車員與 PR 審查找到的 minor 都退回原實作者在本單修。
- 開單後與收尾前跑巡檢 R1、R2、R3、R4、R6。

## hotfix 單

- **誰開**：規格草擬（`Spec drafting`）。試車員（`Test driver`）查出根因後出卡請 Eddie 選緊急或不急，他選緊急才把重現步驟與根因交規格草擬；規格草擬判斷是不是簡單的修復（不改規格單），是才照上面「證據」寫的內容寫一張計劃、開 hotfix 單，不是就走標準流程；沒有這些內容不開。審計是規格審計，派工是統籌，派工前照難度套固定組合定模型、必要時才出派工模型卡（見上面「派工與開工」），實作是單上 `實作角色：` 的主線實作者，試車是試車員（`Test driver`），審 PR 是 PR 審查（`PR review`），卡住找統籌（緊急修正由主線角色處理）。
- **分支與基線**：從 `origin/release` 開 `hotfix/e-<編號>-<英文短名>`；送審前自查的基線是 `origin/release`。hotfix 一律先做，由別張單等它。
- **版號**：有產品版號檔的 repo，計畫部分（「修正方式」）MUST 有「改版號」這一步，在同一個分支和修正一起試車、審查，不另開版號單；發版審查發現沒改就退回實作者補改（elf-team-rule 規則 25「版號」）。
- **先試車再審**：實作者推送後照 elf-team-rule 規則 25 對 `release` 開草稿 PR，追蹤草稿 PR 的自動 code review 修到通過（minor 也修），再把完整 SHA、測試方式與驗收條件交試車員；試車員在唯讀 worktree 試車，沒過或有 minor 退給寫的那一位；通過後核實遠端 head 等於試車 SHA，在 PR 留試車報告，再用交接叫醒 PR 審查。DB 類 hotfix 單，試車員先在臨時測試資料庫實際跑過腳本與回復腳本，通過才交 PR 審查（`references/step-6-verification.md`「DB 腳本」）。修正換了 SHA 要重新試車，沿用原 PR。PR 審查兼檢查密碼外洩等安全問題：問題在程式退實作者，問題在計劃退規格審計（規格審計退規格草擬改計劃、再審，通過後照原路線繼續）；試車員與 PR 審查的退回各自最多 5 次。通過後 PR 審查把草稿 PR 轉成正式 PR，不合併、沒有合併卡，通知發版審查出發版卡（兩種 repo 的順序見 elf-team-rule `references/08-hotfix.md`「發佈順序」；`references/orca-handoff-pr.md`「hotfix」、elf-team-rule 規則 25）。release 快轉後，發版審查開 PR 把 `release` 合回 `dev`（規則 26）。

## 版號單

- **誰開**：Eddie 在發版審查的版號卡選「開版號單 vX.Y.Z」後，發版審查交接給規格草擬 `<repo> 需要版號 vX.Y.Z`，由規格草擬開單（elf-team-rule 規則 39 的版號核對、elf-cicd-versioning 規則 7）；Eddie 指定併入別張單時不另開。
- **內容**：做版號 PR，提交訊息與 PR 標題 `chore(release): vX.Y.Z`，經 PR 合進 `dev` 後發版審查再照常出發版卡。
- **流程**：送審、派工照上面「共通的格式」；開發、草稿 PR、試車、PR 審查轉正式、合併卡都照標準流程沒有相依的路線（`references/orca-handoff-pr.md`），base 為 `dev`。合併後不自動發版。版號單沒有父 Spec，試車連單上全部驗收條件一起試；合進 `dev` 後由 PR 審查直接通知發版審查，發版卡照舊由 Eddie 選。
