---
name: elf-superspec
description: 團隊開新需求、新功能、要開新工作單（新單一律開在 YouTrack，走 references/standard-flow.md 的 15 段標準流程），續做 YouTrack 工作單，或使用者指定 SuperSpec、提到 OpenSpec 或 openspec-* skill（含只說「openspec」或問「OpenSpec 下一步是什麼？」）時使用。續做仍在 Linear 的舊單時，先用 elf-linear-superspec，若專案根目錄有 openspec/ 再載入本指引，單一開發工作單與 hotfix 也適用。
metadata:
  version: 1.6.0
  owner: Elf Express
---

# SuperSpec

## 新單入口（YouTrack）

**新單一律開在 YouTrack，走 [標準流程](references/standard-flow.md)**（Eddie 2026-12-31 的 15 段流程圖）。要開新工作單、或從需求訪談走到發版與結案的任何一段，先完整讀該檔，從它的「新單入口」一節開始。不讀也不能違反的：

- 聊天預設是討論，不寫入任何工作單系統；要開單時各出各的 Orca 原生開單卡（一般需求由規格草擬 `Spec drafting`，維運由 `Ops` 查重後出），卡上列專案、範圍、單種，只有 Eddie 明確選了「在 YouTrack 建立工作單」才由出卡的角色用既有的 MCP 建單；未回答、取消或選「繼續討論」都不寫入。
- 查重或開單失敗時停下告訴 Eddie，MUST NOT 改開到 Linear；核准不等於開單；核准卡、合併卡、發版卡照舊由各自的角色出，同一件事不重複出卡。
- 尚未配置 YouTrack 的專案：不轉移、不雙寫、不新增 Linear 單，新單等配置好再開。
- 仍在 Linear 的舊單照舊流程（`elf-linear-superspec`）在 Linear 做到結案；Linear 之後廢棄，不遷移、不刪除。

**本檔其他各節寫「Linear Spec／Plan」「Linear 留言」的地方**：新單一律讀成同一個 YouTrack 專案上的 Spec／Plan 與留言（標準流程「工作單系統」）；仍在 Linear 的舊單照原文。規格層（`openspec/`）的判定與關卡兩種單都一樣。

## 何時使用

先查目標 repo 的根目錄與工作單階段（新單在 YouTrack，舊單在 Linear）。回覆下一步時說明要用的團隊步驟、產物在哪裡、還缺哪一道核准。有工作單時從目前階段續做。

| 現況 | 下一步 |
| --- | --- |
| 仍在 Linear 的舊工作單 | 照 `elf-linear-superspec` 原流程在 Linear 走完；有 OpenSpec 請求時仍依工作單階段分流，舊單不因載入 SuperSpec 取得新規格層寫入權限。 |
| 新需求，根目錄有 `openspec/` | 照[標準流程](references/standard-flow.md)「新單入口」與第一段（brainstorming 的做法照 `elf-linear-superspec` 步驟 1，寫入改成 YouTrack），先用 `openspec list --specs` 和 `openspec show` 讀既有規格，再討論 Spec。之後依核准關卡使用[規格層](references/openspec-spec-layer.md)。 |
| 新需求，根目錄沒有 `openspec/` | 照[標準流程](references/standard-flow.md)「新單入口」與第一段（brainstorming 的做法照 `elf-linear-superspec` 步驟 1，寫入改成 YouTrack），沿用原 Spec 格式與規格歸檔欄。Spec、Plan 的正本都在 YouTrack。討論完才判斷 Task 數：8 個 Task 以上先「規格已定案」，再寫 Plan；不到 8 個只寫 Plan；取得「計畫已核准」、統籌通過核准卡、核准憑證 `verify` 通過才開工。要導入 OpenSpec，另開工作單並取得該單核准。 |
| YouTrack 新單續做 | 照[標準流程](references/standard-flow.md)判斷在第幾段，從那段接續；各段的做法照它指到的檔案。 |
| 仍在 Linear 的 E-xx 續做、單一開發單、維運、發版或清理 | 由 `elf-linear-superspec` 判斷規模、狀態和生命週期。已依 SuperSpec 規劃的工作單，在對應階段接續其規格層 Task 或驗證。 |

Spec／Plan 用兩段式判定要不要走規格層：

1. **Spec 還沒定案：** repo 根目錄有 `openspec/` 就走規格層，由 AI 補上「影響的規格」。
2. **Spec 已定案：** 看 Spec 有沒有「影響的規格」一節；沒有就是舊單，照原流程，不寫 `openspec/`。
3. **有這一節但 Plan 缺「寫規格差異」Task：** 續做前先按第 4 點查整組。確認缺漏就停在下一個 Task 開始前，退回步驟 3 補計畫，不先寫測試或改程式，也不當成舊單。
4. **同一個 Spec 有多張 Plan：** 接續任何 Task 前 MUST 逐張讀同組 Plan 內文，核對差異 Task 和歸檔步驟；只看本張分工摘要或檔名不足以確認整組無缺漏。整組合計要有一個「寫規格差異」Task，歸檔在疊加順序最後一張；不負責寫差異的那幾張不算缺漏。
5. **只適用 Spec／Plan：** 單一開發工作單、hotfix、維運單、發版、清理不做這個判定。不到 8 個 Task、沒有 Spec 的 Plan 沒有「影響的規格」一節，也不做；只有固定規則 6 的現況校正例外走規格層。

已核准的 Plan 若須補差異 Task 或歸檔步驟，停下並在回覆中說清楚步驟 3 第 8 項的重審順序：「在 Plan 留『計畫已修改 vN（原因）』→ 撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 規格審計重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續。」

### 續做回覆

**MUST 在給使用者的最後回覆逐行填入適用內容**，包含停下待核准、已歸檔或只剩開 PR 的情形。先對照實際讀到的 Spec、Plan 與留言，缺證據寫「未確認」並指出缺項，避免只在工作單留言交代依據。

1. **判定**　已定案的 Spec 有「影響的規格」就寫「Spec 有『影響的規格』，所以走規格層。整組 Plan〈有／缺〉『寫規格差異』Task。」缺 Task 時接著說「仍適用規格層，先退回步驟 3 補計畫」。無該節改寫「Spec 沒有『影響的規格』，屬舊單，不走規格層」，照原流程收尾。有多張時，按第 4 點讀到的內容列出負責差異 Task 和歸檔步驟的 Plan 編號。
2. **步驟 6 既有證據**　歸檔前或因缺歸檔核准而停下前，先讀驗證留言，回覆必寫「步驟 6〈日期〉留言中 change strict 驗證〈結果〉、逐條對照〈結果〉」。本次重驗另列。查無證據就標明未確認，補驗並留言後才算有證據。核准未涵蓋仍須停下，不得歸檔。未到此階段或不適用時省略這一行。
3. **下一步**　交代核准範圍、產物及未完成項目。開發工作單進到步驟 7 須按 `elf-linear-superspec` 開頭「續做 E-xx 必讀」逐項交接。

Spec 未定案時，依根目錄有無 `openspec/` 說明是否走規格層。單一開發工作單、hotfix 在回覆第一行寫明「本單是〈類型〉，不走規格層，因為 Spec／Plan 兩段式判定不適用」，省略歸檔證據，仍須交代下一步。維運、發版、清理照原流程。

生命週期細則用 `elf-linear-superspec`，包含規模判斷、Spec 實作者檢查、worktree、核准憑證與 Guard、Plan 群組、執行與審查、發版和清理。OpenSpec 格式與指令見[規格層操作](references/openspec-spec-layer.md)。

## 固定規則

1. **探索 MUST 用 brainstorming。** 需求釐清、規模判斷、實作者檢查、定案都依團隊步驟 1。根目錄有 `openspec/` 時，先用 `openspec list --specs`、`openspec show` 讀現況規格，再討論相關的舊行為與情境。需要 `openspec-explore` 時限唯讀現有規格與 change，MUST NOT 用它判斷規模、寫檔或產生設計文件。WHY：規模判斷和定案決定是否需要 Spec／Plan，現況規格提供修改前的行為與情境。
2. **執行 MUST 由 superpowers 主導。** 依核准的執行方式走 subagent-driven-development 或 executing-plans，保留 TDD、逐 Task 審查、ledger、裁決與 commit 粒度。`openspec-apply-change` MUST NOT 驅動執行、替代 TDD 或在工作單代勾 Plan。規格差異 Task 以 strict 驗證和規格對照取代 TDD 五步，仍走 Plan 的 Task 執行、核准檢查和審查。WHY：上游 apply 依自己的清單實作，會與團隊執行和驗證關卡衝突。
3. **查閱 OpenSpec 規格 MUST 優先用 CLI；查下一個 Task MUST 讀 Linear Plan。** OpenSpec CLI 用來找 capability 並讀需求及情境。MUST NOT 用 apply 指令或 apply skill 的清單挑下一個 Task。WHY：規格有固定的 capability 路徑，執行順序由受核准憑證保護的 Linear Plan 決定。
4. **MUST 依 Linear Plan 執行、勾選和記錄證據。** SuperSpec MUST NOT 產生 `tasks.md`。遇到既有 `tasks.md`，MUST NOT 照做、委派或勾選，按下方情境 2 處理。WHY：核准憑證對 Linear Plan 描述算雜湊，平行清單會讓實作偏離核准內容。
5. **沒有 `openspec/` MUST 走原本的 Linear 流程。** 不使用 OpenSpec 規格層或上游 OpenSpec skills，MUST NOT 因對話要求而自行 `openspec init` 或建立等價的目錄與設定。MUST NOT 載入或讀取上游 OpenSpec skill 的內文（`SKILL.md` 與其 references），使用者點名某個 `openspec-*` skill 也一樣，直接依本規則走原流程。導入走獨立工作單及其核准。WHY：上游 skills 同步到各工具，是否已有維護中的現況規格要看 repo。WHY（不讀內文）：讀了上游內文就會照它的步驟提問或執行，與原 Linear 流程互相拉扯；要不要用它只看本規則，不需要先讀它。
6. **Spec 與 Plan MUST 走工作單（新單 YouTrack、仍在 Linear 的舊單 Linear；本條其他「Linear」照此讀），寫入規格差異 MUST 通過核准關卡。** Spec 用 brainstorming 談到「規格已定案」，Plan 用 writing-plans 寫到「計畫已核准」，由規格審計建立憑證、實作者 `verify` 通過。這三個條件成立後，只有新流程的固定「寫規格差異」Task 可將定案驗收條件轉錄到 `openspec/changes/`，受原 Guard 保護；只有歸檔時才將該差異併入 `openspec/specs/`。核准前 MUST NOT 寫入，核准後 MUST NOT 在 change 加新決定。**現況校正例外**（Eddie 2026-12-29）：不到 8 個 Task、沒有 Spec 的 Plan，只把過時的現況規格改成符合已合併的行為時，以 Linear 上核准 Plan 的驗收條件作為轉錄依據，取代「規格已定案」；「計畫已核准」與憑證 `verify` 照舊，對應的說明文件可在同一張單一併改。新增或改變產品行為不適用，照本規則先定案 Spec。做法見[規格層操作](references/openspec-spec-layer.md)「沒有 Spec 的現況校正」。WHY：Linear 留言是定案與核准的正本，憑證只保護 Linear Plan，OpenSpec 差異供驗收追溯和日後歸檔。WHY（例外）：已合併的行為已經審查與驗收，校正現況規格不產生新決定；不到 8 個 Task 的工作沒有 Spec，只能以核准 Plan 為依據。
7. **團隊的 OpenSpec 請求 MUST 由 SuperSpec 依工作單分流。** 即使工具同時載入通用入口 `openspec`，有無 `openspec/` 都依本 skill 判斷下一步。團隊流程裡一律 MUST NOT 執行上游 13 份 OpenSpec skill 的工作流：`openspec`、`openspec-explore`、`openspec-propose`、`openspec-ff-change`、`openspec-new-change`、`openspec-continue-change`、`openspec-apply-change`、`openspec-onboard`、`openspec-archive-change`、`openspec-bulk-archive-change`、`openspec-sync-specs`、`openspec-verify-change`、`openspec-update-change`；使用者明指其中任何一份也一樣。MUST NOT 用上游 explore 主導需求；唯一保留的是規則 1 已允許的：有 `openspec/` 時用 `openspec-explore` 唯讀查現況規格與 change。歸檔只用 CLI `openspec archive <change> --yes`，MUST NOT 用 `openspec-archive-change`（含它的「Archive without syncing」選項）、`openspec-bulk-archive-change` 或 `openspec-sync-specs`。驗證只照團隊步驟 6，MUST NOT 用 `openspec-verify-change` 取代或補充。核准後要改需求照下方情境 1，MUST NOT 用 `openspec-update-change` 直接改 change。WHY：上游工作流產生自己的 proposal、design、tasks 或驅動實作，會繞過 Linear 的 Spec 定案、Plan 核准和 TDD 關卡；上游的歸檔與同步 skill 自己搬移、合併檔案，而且可以不同步就歸檔；上游的驗證與更新 skill 會產生另一套結論或直接改 change，繞過步驟 6 與重新核准。
8. **MUST 依步驟 6 核對證據。** 有 `openspec/` 且採新流程時，另核對差異、現況規格和未受影響的行為。歸檔前先確認最後一張適用 Plan 的有效核准涵蓋歸檔。Plan 未列這一步就停下補計畫重審，不得先歸檔。核准涵蓋且步驟 6 的驗證通過後、交試車員試車與步驟 5-1 開草稿 PR 之前，在同一分支歸檔（歸檔屬步驟 6，Linear《流程步驟 6》「前提」與「做法」第 2 項）。WHY：驗收覆蓋變更及其他既有行為，歸檔提交才能與引入行為的 PR 一起追溯；試車後才歸檔會多一個提交，受測 SHA 對不上就要重新試車。

使用者要求繞過規則時，MUST 在回覆說明適用的規則與理由，並按表列步驟繼續可做的事。明寫 Spec 正本在 Linear，Plan 正本也在 Linear。有 `openspec/` 且採新流程時，明寫通過規則 6 的核准關卡後，只有 Plan 的固定「寫規格差異」Task 才能把定案驗收條件（現況校正例外是核准 Plan 的驗收條件）轉錄到 `openspec/changes/`。沒有 `openspec/` 時，明寫本案走純 Linear 流程，規格差異路徑不適用。

即使使用者給了交付時限，或回覆還須釐清需求，MUST 另以一句直接詢問：「你要不要把這項規則的修改交給文件維護（`Docs upkeep`）？」改流程規範不開工作單，YouTrack 與 Linear 都不開（Linear《開發流程規範》「修改本規範」、[標準流程](references/standard-flow.md)「兩庫特例」）；只告知可以交給文件維護未完成詢問。對話中的催促或口頭允許不改變核准狀態。

### 七項取用

OpenSpec 的設計寫法、差異格式與附加驗證規則，僅用於根目錄有 `openspec/` 的新流程工作單。

| 環節 | 由誰負責 | 取用做法 |
| --- | --- | --- |
| 1. 釐清需求 | brainstorming | 使用 capability 清單：用 CLI 讀現況，Linear Spec 加「影響的規格」並沿用名稱。 |
| 2. 設計文件 | Linear Spec | 設計決策寫選擇與取捨；風險逐項配緩解措施；待決問題僅留不改變規格與做法者。 |
| 3. 驗收條件與規格差異 | Linear Spec 定案，OpenSpec delta 定義轉錄格式 | 自 Spec 的粗體需求名稱追溯；ADDED／MODIFIED／REMOVED／RENAMED；一條需求一個行為，MODIFIED 貼完整原需求再改，跑 strict。 |
| 4. 計畫 | writing-plans，正本在 Linear Plan | 每個 Task 的 `Covers:` 對應需求名稱，並列測試名稱；安排固定規格差異 Task；不產生 `tasks.md`。 |
| 5. 執行 | superpowers | TDD、逐 Task 審查、ledger、裁決；差異 Task 以 strict 和逐條對照驗證；不取 apply-change。 |
| 6. 驗證 | 團隊步驟 6 與 spec-verification | REMOVED 先讀原規格再查行為已無；未驗到記「未驗證」；記錄 CRITICAL／WARNING／SUGGESTION。 |
| 7. 核准後改需求 | 團隊「計畫已修改 vN」關卡 | 改 Spec 時同步檢查 Plan 的 `Covers:` 及受影響的規格差異，重新核准且 verify 通過後才改差異。 |

### 產物和正本

| 階段 | 輸入 | 輸出 | 正本 |
| --- | --- | --- | --- |
| 釐清需求 | 使用者描述、唯讀的 `openspec/specs/`（已導入的 repo） | Spec 設計與驗收條件，另列影響的規格（已導入的 repo） | Linear Spec |
| 計畫 | 已定案的 Spec | Plan Tasks；有規格層時加 `Covers:`、固定差異 Task 與最後一張 Plan 的歸檔步驟 | Linear Plan |
| 執行 | 匯出的 Spec／Plan、有效核准憑證 | 程式、測試；有規格層時由固定 Task 寫 `openspec/changes/e-<Spec 編號>-<英文短名>/`（現況校正例外用 Plan 編號），只有 `proposal.md` 與 `specs/` | 程式與測試在 repo；Linear Spec 是需求正本，差異轉錄定案驗收條件 |
| 審查 5-1／5-2 | 分支、Plan、Spec 與差異 | 審查結論、回應與修正證據 | Linear 留言 |
| 驗證 6／歸檔 | Spec、差異、現況規格及實際測試輸出 | 驗證留言，含 strict 輸出及歸檔 commit（有規格層時） | Linear 留言；歸檔後的現況規格正本在 `openspec/specs/` |

### 三種情境

1. **Plan 核准後要求改需求。** 立刻停下，依既有步驟 4 的「需要改規格」請 Eddie 在父 Spec 決定。取得同意後交回規格草擬修改 Linear Spec 的驗收條件，送規格審計重審，由規格審計留「規格已定案」重新定案；逐一查受影響的 delta 和 Plan 的 `Covers:`，修訂受影響的 Task（含固定差異 Task）。依步驟 3 在 Plan 留「計畫已修改 vN」，撤銷舊憑證（`revoke`），重新送審，規格審計核准並重建憑證，實作者重新 `verify` 通過後才按最新 Spec 重寫差異。MUST NOT 先改差異或套用新行為再補工作單。
2. **既有 `tasks.md` 與核准 Plan 衝突。** 以核准的 Linear Plan 為準。列出具體衝突，在該 Plan 留言並請 Eddie 決定保留或刪除 `tasks.md`；不依它實作、委派或勾選，也不自行刪除。原 Plan 的續做照既有核准檢查。
3. **repo 尚未導入 OpenSpec。** 由 SuperSpec 指向既有 brainstorming 或工作單所在步驟，續用 Linear Spec／Plan 和原驗證流程。Spec「規格歸檔」照範本填。每道既有核准照走；導入另開單取得核准，現在不得 init。

## 標準範本

從現況規格到 Linear Spec／Plan、差異、strict 驗證和歸檔的[可複製範本](references/openspec-spec-layer.md)，只在目標 repo 已有 `openspec/` 且採新流程時使用。其他工作單用既有的「Spec 驗收與驗證細則」（`elf-linear-superspec` 的 `references/spec-verification.md`）。

## 禁止簡化

- 不因工具自動載入通用入口、使用者指定上游指令或交付期限而跳過工作單及核准憑證。
- 不把 CLI strict 通過當成驗收通過。逐條對照需求與測試，保留既有行為的驗證證據。
- 不把現況規格當成 drafting 區；核准後先寫差異，歸檔才合併現況。
- 不把「未驗證」當通過，也不替其他 Plan 勾驗收。

## 檢查清單

- [ ] 新單照[標準流程](references/standard-flow.md)：聊天只討論，Eddie 在開單卡（一般需求是規格草擬的、維運是 `Ops` 的）選「在 YouTrack 建立工作單」才開單；開單失敗沒有改開到 Linear；尚未配置 YouTrack 的專案沒有開單。
- [ ] 已依工作單階段、是新單（YouTrack）還是仍在 Linear 的舊單，及根目錄有無 `openspec/` 分流。
- [ ] 有規格層時已讀現況，Spec 列出影響的規格與同名驗收條件，Plan 的 `Covers:` 對應測試和固定差異 Task。
- [ ] 差異寫入前有 Spec 定案、Plan 核准、憑證 verify 通過；差異只轉錄定案條件（現況校正例外以核准 Plan 的驗收條件取代 Spec 定案，規則 6）。
- [ ] 審查證據含差異對照；步驟 6 保有完整驗證及多 Plan 的認領邊界。
- [ ] 適用時由最後一張 Plan 在試車與開草稿 PR 前歸檔，核對現況合併、封存原差異並留下證據。

## 常見錯誤

| 遇到 | 做法 |
| --- | --- |
| 只說「openspec」、問下一步，或直接要求 propose | 先讀工作單階段及 repo 根目錄；開始新需求時依上表走 brainstorming，說明當前欠缺的關卡。 |
| 已核准的 Plan 之外還有一份勾過的 tasks 清單 | 在 Plan 留言列衝突，請 Eddie 決定如何處理檔案，按核准 Plan 行事。 |
| 測試全綠，但 Spec 的部分範圍沒有證據 | 仍須查「範圍（要做）」與「已決定的做法」，缺證據就不勾驗收、不開 PR。 |
| 單一開發工作單或 hotfix 改到的行為在 `openspec/specs/` 有對應需求 | 照常做完，不問 Eddie、不寫 `openspec/`。讀取對應 spec 的 `### Requirement:` 標題，從目錄取 capability、從標題逐字取需求名稱，不用情境或行為摘要代替。在該工作單留言「現況規格尚未更新：`<capability>` 的 `<需求名稱>`」。 |

## 待確認

以下三項都還沒有真實案例，規則待訂：

1. 單一開發工作單與 hotfix 改到已寫進 `openspec/specs/` 的行為時怎麼更新規格。碰到時照「常見錯誤」那一列標記後繼續（Eddie 決定，2026-12-14）。
2. 歸檔之後（PR 審查、CI）才被要求改行為，或 PR 審查判定已歸檔的差異有錯。歸檔在開草稿 PR 之前，所以 PR 審查一定在歸檔之後；這時活躍 change 已不在，怎麼修（重開 change、補一個差異 Task、或其他做法）還沒有規則。碰到時停下問 Eddie，不自行改現況規格，也不還原封存。
3. 兩張 Spec 並行修改同一條需求。碰到時停下問 Eddie。

舊規則的「Plan 核准後用 change 落地」已定案為固定差異 Task 轉錄確定的驗收條件；改需求走重新核准，流程不產生 `tasks.md`。
