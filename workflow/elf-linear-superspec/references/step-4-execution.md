# 步驟 4：執行 → Plan

（文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

**開工**

- 依 Plan 的檔案清單載入對應的領域 skill，照 `references/domain-skills.md` 的表；只載入符合的，不全部載入。派 worker 時把名稱寫進指示。
- 確認工作目錄是本 Plan 的 worktree；Spec／Plan 的 Plan 另確認狀態檔已 commit（單一開發工作單不建）：第一張 Plan 是 `E-<Spec 編號>.yaml`，同一個 Spec 第二張以後是 `E-<Plan 編號>.yaml`（步驟 2 第 7 項）。沒有就先回步驟 2 把它建好（步驟 2 排在核准之後，到這一步才建是正常順序）。
- 確認 Plan 有「計畫已核准」留言、之後沒有還沒核准的「計畫已修改」留言（「計畫已核准」是留言，不是標籤：團隊沒有這個標籤，MUST NOT 因為工作單沒有這個標籤就判定未核准）；Spec／Plan 的 Plan 再確認核准憑證有效（單一開發工作單沒有憑證）：照步驟 3 第 9 項把 Plan 描述與全部留言寫成暫存 JSON（描述與留言 MUST 使用建立時相同的已驗證 Linear MCP 來源。新版 Linear MCP 的讀取結果照 `references/open-items.md`「Linear MCP 憑證輸入」的轉換步驟轉換後可用於 `verify`，實測範圍是 prose-v2 憑證、留言都沒有回覆的 Plan（`create` 與 `verify`）；有回覆的留言、其他富文字與舊版憑證還沒驗證，遇到時沒有相容來源就停下回報，不能據此撤回或重建，MUST NOT 用 `orca linear issue` 的描述，原因見該項），用建立器跑 `verify --plan E-<Plan 編號> --input <暫存 JSON>`（四個驗證時點之「開工前」）。實作者在這裡只 `verify`，MUST NOT `create` 或恢復憑證（步驟 3 第 9 項）：還沒建立憑證，或結果不是通過，一律停下請規格審計處理。exit 1 時依稽核摘要的建議動作處理：
  - `revoke`（核准已撤回或核准留言不在 Plan 上）→ 用建立器 `revoke`、停止實作、在 Plan 留言
  - `recreate`（已有更新版號的核准）→ 停下，在 Plan 留言並交回統籌，請規格審計重建憑證；實作者不 `create`。規格審計重建後，實作者再 `verify` 一次，通過才開工
  - `stop`（雜湊不符、沒有憑證或憑證損壞）→ 停下，在 Plan 留言並交回統籌，請規格審計處理，不開工，也不自行用目前的描述重建憑證；留言寫明這次的描述取自哪個來源（Linear MCP 或其他），來源不同造成的不符由規格審計照下面「來源不同時的重建」處理，證明不了就當成核准後被改過；「可能只是格式差異」不是理由，勾選、換行、`<issue>` 連結 `href`、Markdown 散文中的 Linear issue 自動連結與純文字 `E-<n>`（含網址編碼與 slug）的差異建立器已排除；fenced／indented／inline code、blockquote 內 code 與 HTML 字面區塊內的連結及殼層字元一律算修改（checkbox 與 `<issue>` 標籤仍依原規則）

  來源不同時的重建（只有規格審計做）：雜湊不符本來是用來發現核准後的修改，所以 MUST 先證明描述沒被改過才重建。① 規格審計用建立憑證時的同一個來源（`orca linear issue --json` 的描述）對現有憑證跑一次 `verify`，exit 0 才算證明描述從 `create` 之後沒有改過；② 通過後，才用 Linear MCP 的描述與原核准留言 `create` 重建，再用 Linear MCP 的描述 `verify` 一次，並在 Plan 留言附上這兩次的稽核摘要；③ 第 ① 步不通過、無法取得當時的來源，或不確定當時用哪個來源，MUST NOT 重建：照下一段 `updatedAt` 的判斷處理，無法逐項證明只是勾選變化時要求重新送審。「當初來源不同」這句話本身不是證明。

  Guard 擋下而核准目錄只有 E-377 的舊四欄位核准檔時：舊檔一律視為未核准。實作者 MUST NOT 依舊檔或原核准留言 `create`，也不恢復憑證，只 `verify`，停下在 Plan 留言請規格審計判斷並重建。規格審計只有以下三點都能證明，才依原核准留言 `create`：Plan 尚未完成或取消、後續仍會寫實作檔；找得到原核准留言；原核准留言之後沒有未重新核准的實質修改（只有勾選變化）。Plan 的 `updatedAt` 晚於核准留言又無法逐項證明只是勾選時，規格審計不依舊留言建立新憑證，改為要求重新送審（`guard.md`「多台機器與舊格式遷移」）。

  Plan 群組（規則 17）：群組的第一批（含同時派的各張）開工前，逐張確認全組都有「計畫已核准」留言，並彙整全組各目標機的 `verify` 結果；任一張不通過，全組都不開工。之後每張開工前只跑自己那張的 `verify`。為什麼：全組核准是開工條件，第一批開工時是唯一能一次確認的時點。

  讀規格審計的「執行方式：」留言照做；Spec／Plan 的 Plan 沒有就在 Plan 留言請規格審計選定（單一開發工作單不強索），不問 Eddie。開始第一個 Task 時 Plan 改為 **進行中**。
- **匯出計畫**（在 worktree 根目錄）：
  1. 先建 `.superpowers/sdd/`，在裡面寫一個內容只有 `*` 的 `.gitignore`。上游 `sdd-workspace` 也會建這個檔，先建是為了讓匯出檔從一開始就不被 git 看到。
  2. 僅供閱讀，用 Linear MCP `RetrieveEntities` 分別讀全兩張 Issue 的 `description`，把 Plan 描述存成 `.superpowers/sdd/E-<Plan 編號>-plan.md`，父 Spec 存成 `.superpowers/sdd/E-<Spec 編號>-spec.md`。
  3. 匯出的 Plan 拿掉「## 完成檢查」一節。上游在最終審查前會讀最後一個 Task 之後的計畫層章節，把裡面的檢查逐項執行；「完成檢查」的項目（驗證證據、PR、發版、清理）是步驟 6、7 才做的，留在匯出檔裡會被當成這時要跑的檢查。
  4. 把匯出 Plan 的「**Spec：**」整行換成 `**Spec：** .superpowers/sdd/E-<Spec 編號>-spec.md`，讓執行者讀得到規格。
  5. 一律以這個相對路徑當 `PLAN_FILE`（ledger 第一行靠它對應本 Plan）；ledger 在 `.superpowers/sdd/E-<Plan 編號>-plan/progress.md`。
  6. repo 的格式化或 lint 工具（例如 prettier）會掃到 `.superpowers/` 時，把它加進該工具的忽略清單，用一個 `chore` commit 提交到本分支，並當成裁決記進 ledger。不提交的話 worktree 會一直有未提交的變更，收尾時移除不了。
- **上游腳本的路徑**：`sdd-workspace`、`task-brief`、`review-package`、`task-start`、`task-done` 一律用 skillshare 來源樹的路徑、以 `bash` 執行，例如 `bash <skillshare 來源>/_superpowers/skills/subagent-driven-development/scripts/sdd-workspace .superpowers/sdd/E-<Plan 編號>-plan.md`（來源路徑看 `skillshare status` 的 Source；上游不保證腳本有執行權限）。不用同步後的 `~/.claude/skills/<skill>/scripts/`：`task-start`／`task-done` 用相對路徑找 subagent-driven-development 的腳本，同步後每個 skill 是一個最上層資料夾、沒有上游的 `skills/` 結構，可能找不到。
- 審查包的 `MERGE_BASE` 用 `git merge-base origin/dev HEAD`（hotfix 用 `origin/release`），不用上游範例的 `main`。

**執行中**

- Spec／Plan 的 Plan：每個 Task 開始前、每個 Task 完成準備 commit 或勾選前，各重讀 Plan 描述與全部留言跑一次 `verify`（四個驗證時點的後兩個），結果不通過時照「開工」的建議動作處理（`revoke` 由實作者執行；`recreate`、`stop` 與其他不是通過的結果，實作者不 `create`，停下請規格審計處理）；看到「核准撤回」就照步驟 3 第 9 項撤回。為什麼：核准後改計畫或撤回，Guard 本身看不到。核准留言有 `帶進實作：` 時，實作者照改並在 Plan 留 `帶進實作結果：` 逐項寫結果；這不算改計畫，不留「計畫已修改」、不停工（`references/orca-handoff-spec.md`「審 Plan 分兩級」）。
- 每個 Task 完成（ledger 寫下 `Task N: complete`）時做三件事：
  1. 用 Linear 工具局部更新描述，把該 Task 的每一行 `- [ ] 步驟 N.M` 改為 `- [x] 步驟 N.M`，只改這些行，不重送整份描述。Linear 會存成 `- [X]`，兩者都代表已完成。
  2. 在 Plan 留言一則：`Task N 完成（commits <a>..<b>）`、驗證結果（4-1：`task-done` 的測試結果；4-2：Task 審查的規格與品質結論、修正了幾輪）、本 Task 期間 ledger 的 `Ruling:` 行原文（開工前掃描計畫時的裁決併入 Task 1 這則）、隊友換人與原因、本 Task 的用時（寫法見下一條）。
  3. 把本單的開發分支推到 `origin`（`git push -u origin <分支>`，MUST NOT `--force`）。疊加 Plan 中不是最後一張的也照推，主線每張依規則 17 交試車員試車後開 PR。為什麼：worktree 或本機分支被刪時，推過的提交還在遠端（elf-team-rule 規則 19「Orca 的自動清理」）。
- 每個 Task 記用時，寫進上面那則完成留言。時間一律用 `TZ=Asia/Taipei date '+%Y-%m-%d %H:%M'` 的輸出（下面寫成 `<時間>`）：
  1. **記在哪裡**：有 ledger 的 Plan 記在 ledger。單一開發工作單（hotfix 單、版號單）不匯出、沒有 ledger，記在該 worktree 的 `"$(git rev-parse --git-dir)/elf-task-times"`，這個檔在 git 目錄裡，不會被提交。ledger 還不存在時（4-1 的第一個 Task，上游要到第一次 `task-done` 才建立），先建立並寫第一行 `# SDD ledger — plan: <PLAN_FILE>`，再加時間行；第一行不是這一行，上游會當成別張 Plan 的 ledger。之後 `task-done` 看到 ledger 已存在就只往檔尾附加，不會覆寫。
  2. **起點**：開始做一個 Task 時（4-1 的 `task-start` 之後、4-2 派出實作隊友之前、單一開發工作單開始寫該 Task 的測試之前）加一行 `Task N: start <時間>`。上游的 `task-start` 只印 brief 與 BASE，不記時間。
  3. **終點**：Task 做完時加一行 `Task N: end <時間>`。有 ledger 時是 ledger 寫下 `Task N: complete` 之後緊接著加（4-1 是 `task-done` 通過，4-2 是 Task 審查與修正都結束），所以審查與修正算在內；上游的 `complete` 行只有提交範圍，沒有時間，不能拿來當終點。單一開發工作單是該 Task 的測試全部通過並 commit 的時候。
  4. **等 Eddie**：停下來等 Eddie 回覆時加一行 `Task N: wait <時間>`，收到回覆繼續做時加一行 `Task N: resume <時間>`；M 是這些區間的分鐘數加總。
  5. **留言寫法**：`用時 HH:MM–HH:MM（N 分鐘）`，N 是終點減起點的全部分鐘數，含等 Eddie 的時間；有等就在後面加 `，其中等 Eddie M 分鐘`，沒有等就不寫。跨日時起訖都帶日期：`用時 12-18 23:40–12-19 00:25（45 分鐘）`。
  6. 起訖與 M MUST 來自上面記下的時間行，MUST NOT 憑印象或用提交時間推。缺起點或終點（例如 ledger 是重建的、Task 是補留言的、寫下 `complete` 後還沒加 `end` 行就中斷）就寫 `用時 未記錄（原因）`；只缺 `wait`／`resume` 的其中一行就不寫 M，改寫 `，等 Eddie 的時間未記錄`。都不推算。
  為什麼：用時是之後估每個 Task 要多久的唯一依據，從提交時間推分不出開工前與等人的空檔；VM 與 CI 的時鐘預設是 UTC，不指定時區會差 8 小時。上游續跑只認 `Task N: complete` 與修正輪的行（`subagent-driven-development` 的 `references/resuming.md`），多出來的 `start`／`wait`／`resume`／`end` 行不會讓它重派或跳過 Task；這一點是讀文件得出的，還沒有實際續跑驗證過。
- **改之前查影響範圍**：改函式簽名、搬移、重構或刪除程式前，寫程式的人（含隊友與修正隊友）MUST 照 `elf-codegraph` 查：這個 worktree 沒有索引而主工作樹有時，先 `codegraph init -y --local-only`；接著 `codegraph sync`，再 `codegraph impact <符號>` 或 `codegraph callers <符號>`，逐一處理查到的呼叫者，並用 Grep／`rg` 補查名稱與相關字串。這個 worktree 與主工作樹都沒有索引、沒裝或指令失敗時，只用文字搜尋並註明，不停工、不自行安裝。實作者開 worker、實作負責人派隊友或修正隊友時，MUST 把這一條交代清楚；寫程式的人回報符號、用的指令、查到的呼叫者與處理方式，沒有這類修改也要說沒有，步驟 6 第 3 項留言要用。為什麼：AI 最常見的退化是改了 A 漏改 B；codegraph 又抓不全執行時才決定的呼叫，所以文字補查不能省（`elf-codegraph` 第 3、4 條）。
- commit 訊息附 Plan 編號，例如 `feat(E-32): 新增匯率同步排程`。
- 主線上游有問題時依規則 17 暫停受影響下游，由原實作者在所屬分支修正，註明 Plan 編號並在原單留言。重做試車、審查與 CI，重新交付完整 SHA，逐張重驗後恢復。
- 主線派工後需拆單時，實作者停在安全點，將 Plan、版本、原因與證據交回 Dispatcher，由 Dispatcher 暫停全組並退回 Spec auditor，再由 Spec auditor 交 Spec drafting 拆單。照規則 17 受控拆分，未重新核准及驗證前不得恢復。以下自行裁決不適用拆單。
- **計畫與實際不符：照上游的裁決制**，不停下來等。以 Spec 為最高依據自己決定，記進 ledger：`Ruling: <決定> — <理由> — <錯了的代價>`，然後繼續。超出 Spec 範圍的需求不裁決（團隊補充）：照 Spec 也能完成 Plan、只是發現 Spec 沒涵蓋的新需求，就不做，寫進本單「後續清單」留言（用 superpowers 時同時記在 ledger），繼續原 Task，不開新單、回覆也不提議開單（Linear《流程總覽》鐵則 6，格式見 `references/orca-no-new-tickets.md`）；範圍內的小問題三個條件都符合（改動在本單已列的檔案內、不改對外介面、不需要新的設計判斷）就當場修，在完成留言記一筆；不改 Spec 就完成不了 Plan，屬於下面的「需要改規格」。停下來問使用者的情況：上游的四種（不可逆或破壞性的操作；安全相關的動作；worktree 以外的副作用，例如合併、推送共用分支、發佈；計畫壞到每條路都只能猜），加上本團隊的兩種（需要改規格；elf-team-rule 規則 13 列的 git 停止條件，例如 `--ff-only` 失敗、衝突、push 被拒）。上游本來也要求停下來的：基線測試不乾淨（using-git-worktrees）、連續 3 次修不好（systematic-debugging；4-2 的做法見 S2）。
- 主線誰寫、誰審由 Eddie 在「派工模型卡」成對選好，實作者照「已派工」留言的「實作模型：」開 worker，不自己決定、用不了也不自行換一家；單上沒有這一行時退回統籌，不自己問 Eddie 誰寫、誰審；統籌不在 `orca bot list` 時先請文件維護（`Docs upkeep`）出卡建立（`references/orca-dispatch-model.md`）。
- 派發 subagent **一律明確指定模型**（省略會繼承 session 模型）。各角色用哪一級見「隊友（subagent）規則摘要」。
- **不閒等**（Eddie 2026-12-24，item 1067；本節是正本，其他檔只指過來）。為什麼：2026-12-24 量 11 張單，實作 worker 做事約 370 分鐘、兩次指示之間停著約 295 分鐘，其中約七成在等唯一的共用測試主機。
  1. **首步只回報、不停**：統籌要的第一步證據（第一個 Task 真的開始了，例如 `Task 1: start` 那行與第一個失敗測試的輸出），worker 送出後 MUST 在同一輪接著做下一步；實作者 MUST NOT 為此在 worker 的指示裡寫「結束本輪」「停等」之類的話。為什麼：統籌只要回報，叫 worker 停，它就停到下一次指示。worker 只在既有的停止條件停下（憑證或基線不符、被 Guard 擋下、衝突、只有 Eddie 能決定的事、Task 的獨立審查等，見下面「計畫與實際不符」與步驟 3 第 9 項），這些一條都不放寬。worker 用 `orca orchestration send --type question --subject 'E-<編號> 首步證據' --body '<證據>，不用回答'` 送（不寫 `--to` 就送給派工的實作者），送完接著做；實作者收到就把證據轉給統籌，不用回覆 worker（2026-12-24 在 Orca 1.4.321 實測）。為什麼：一般的 `--type status` 叫不醒派工的一方，實作者收不到就轉不出證據；不用會停下來等回答的 `orca orchestration ask`。
  2. **等共用測試主機時先做不用主機的事**：寫程式與測試、靜態檢查、已完成 Task 的獨立審查、Linear 證據。還有這類事可做時，MUST NOT 只因主機被佔就結束本輪。為什麼：E-726 Task 1 用了 164 分鐘，其中 140 分鐘在等主機。這不允許 Plan 或停止條件禁止的事，也不在 Eddie 的 Mac 上跑重的建置或測試。
  3. **共用主機上的每一批測試都有時間上限與失敗上限**：統籌放出主機時，MUST 為這一批寫明兩個上限；規範不定數字（Eddie 沒給），由統籌每次寫。到任一個上限，實作者 MUST 結束這一批、保留輸出、清理、把主機交還，再離開主機分析失敗。為什麼：E-556 有一批跑了 41 分鐘、失敗 42 個，三張單在後面等。
  4. **遠端主機資源不夠，先通知 Eddie 再開 VM**（Eddie 2026-12-24：「需要補充如果遠端主機VM資源不夠，要通知我再開VM」）：發現的人（實作者、試車員、維運）告訴統籌；統籌自己讀一次那台主機，用一張卡告訴 Eddie：哪台主機、缺什麼（CPU、記憶體或磁碟）與量到的數值和時間、哪些單在等、建議怎麼做。機器人 MUST NOT 自己開 VM 或改主機規格。為什麼：開 VM 要 Eddie 先知道（他的原話）。他回覆前，等著的單照第 2 點先做不用主機的事。有單在等，而主機因記憶體、CPU 或磁碟不夠，放不下三張以內的下一張（第 5 點），就算資源不夠，卡上建議加記憶體或開 VM（Eddie 2026-12-25：記憶體不夠時告訴他，他加記憶體或開 VM）。三個位置都滿了只是排隊、量測工作要單獨用主機、映像建置在錯開，都不算資源不夠，MUST NOT 出這張卡。同一台主機同一個缺口只開一張卡，還沒回覆前不出第二張。
  5. **一台遠端主機一次最多跑三張單**（Eddie 2026-12-25，item 1148：「一次三張，必要時我在開記憶體」；取代 2026-12-24 item 1087 的兩張）。以下是做法，不是 Eddie 的原話：每張用自己的沙盒；由統籌安排，實作者與試車員 MUST NOT 因主機看起來有空就自己進場。為什麼（一台放多張）：2026-12-24 16:00–19:50 兩台主機的 CPU 平均閒置都超過七成，單卻在排隊。建立沙盒時 MUST 明寫記憶體上限（`sbx create -m`），不靠預設值：主機 32 GB 預設 `-m 8g`，15 GB 的主機預設 `-m 4g`；某張單要更多由統籌寫明。為什麼：不寫時一個沙盒最多用到主機記憶體的一半（`sbx create --help`），兩張就可能用滿。這兩個預設夠不夠還沒量過：某一批因記憶體不足失敗，不當成程式的問題，由統籌改用較大的上限重跑。放下一張前，統籌 MUST 先讀一次那台主機的實際大小與可用記憶體，兩個條件都要成立：正在跑的沙盒上限加這一張，不超過主機記憶體減 2 GB；當下可用記憶體至少是這一張的上限加 2 GB。之前建立、沒寫上限的沙盒按主機記憶體的一半算。各張的映像建置與打包錯開，MUST NOT 同時開始；為什麼：同時建置會互搶 CPU 與記憶體（這是預防，還沒量過）。量耗時或記憶體的工作單獨用一台；為什麼：旁邊有別張單，量到的數字不準。並行時某一批逾時，或出現和這次修改對不上的失敗，先等那台主機沒有別張單時單獨重跑一次，再判斷是不是程式的問題；單獨重跑仍失敗就照原本的失敗處理；重跑也受第 3 點的兩個上限管。
  6. **下指令前先核對沙盒是本單的**（Eddie 2026-12-24，item 1087：選「要補，繼續一台兩張」；決定的是「下指令前先核對沙盒是自己的」）。不管一台跑幾張都適用。每次對沙盒下指令前（執行、啟動、停止、刪除都算），MUST 先核對沙盒全名就是本單建立時記下的那一個；不符就 MUST NOT 下指令，停下回報。腳本裡寫死的沙盒名稱也要核對，MUST NOT 沿用別張單的腳本。核對的是記下的全名，不是名稱裡有沒有單號：`testing/elf-unit` 的 `references/local-sandbox.md` 範例名稱是 `elf-test-<uuid>`，不含單號。別張單的沙盒 MUST NOT 碰，已經交還的也一樣；為什麼：對已停止的沙盒下指令會把它重新啟動。為什麼要核對：2026-12-24 E-725 與 E-726 同在 .236，E-726 的 worker 在 E-725 的沙盒執行了 8 次指令、停止 1 次，其中 6 次在 E-725 交還之前，兩張單的證據因此要重新核對，E-726 的 2.4 沒有跑完。
  7. **沒有指定主機的單，排給先空出來的那一台**（Eddie 2026-12-24，item 1081：選「要寫」）。以下是做法，不是 Eddie 的原話：Plan 或 Spec 沒有指定主機時，統籌把單排給先空出來的那一台遠端主機，不必都等同一台。指定了主機就照指定的。MUST NOT 為了換主機改動已答應別張單的時段。放之前照第 5 點先讀一次那台主機。為什麼：2026-12-24 E-725 在 .236、E-741 在 .237 同時跑，重疊約 4 分鐘，兩批各 109 項全過，可用記憶體最低 8500 MiB 與 10924 MiB；E-741 進場前等了約 93 分鐘。只試過這一次，不能當成證明。
  8. **收回主機時排好下一個時段**（Eddie 2026-12-25）。以下是做法，決定的只有這一句：統籌收回共用主機時（做完、到時間上限、到失敗上限、中途停下都算），那張單的主機工作還沒做完，MUST 當場做其中一件：① 排好下一個時段，直接告訴實作者或試車員；② 現在還不能排時，在那張單的 item 寫明在等什麼、由誰、在什麼時間再排，並設好會叫醒統籌自己的提醒或事件。等的事解決了（例如規格審計裁定下來），就照 ① 排，不等對方來問。對方的提醒只是保底：提醒到了仍沒有時段，對方 MUST 通知統籌一次，不能只核對完就結束。為什麼：2026-12-24 有一張單在晚上交還一台遠端主機，4 分鐘後規格審計裁定可以接續，之後沒有人再排時段；實作者的提醒兩小時後只核對、沒往下推，又過了約半小時才被發現重排。
- 4-1 Native：照 executing-plans，本 session 就是實作者，用 `task-start`／`task-done` 記 ledger；最後一樣照步驟 6 貼證據，推送後交試車員試車並回報統籌，由試車員開草稿 PR（步驟 5-1）。
- 4-2 Subagent-driven：照 subagent-driven-development，每個 Task 一位全新實作者、一位 Task 審查者。同一張 Plan 的實作隊友一次只派一個；實作負責人不自己修程式，審查發現的問題交回實作隊友。
- S1：必須親眼看到失敗、親眼看到通過才能勾。
- S2：修好後留言現象、根因、修法、新測試。4-1 由本 session 照 systematic-debugging，連續 3 次修不好就停下質疑架構並問使用者；4-2 的實作隊友回報 BLOCKED 或 NEEDS_CONTEXT 時，實作負責人照上游處理：補資訊、換更強的模型、拆小；計畫本身有誤時照裁決制決定修正、記進 ledger、帶著裁決重派。需要改規格，或計畫壞到每條路都只能猜時，才停下來問使用者；需改規格時，使用者同意後回 Spec 修改並留言。
- S3：只用在彼此獨立的問題調查（例如多個不相關的失敗），同一張 Plan 的實作 Task 不並行；整合後跑完整測試，留言並行清單與整合測試結果。
- S4：照 writing-skills 跑壓力情境，派發時明確指定模型；兩次的模型、情境與結果寫進該 Task 的完成留言。新內容下仍不照做、要改已核准的文字時，屬於「需要改規格」，停下來問使用者。

**續跑**（新 session、換 worktree、context 壓縮後）

- 「在哪一步」看 Linear 狀態（步驟 0 的判斷表）；「做到哪個 Task」看 ledger 與 `git log`。ledger 第一行寫的是本 Plan 的匯出檔時，有 `Task N: complete` 的 Task 已完成，不要重派。
- Linear 勾選與 ledger 不一致時，以 ledger 與 `git log` 為準，補勾 Linear、補留 Task 完成留言；補留的留言沒有 ledger 的 `Task N: start` 或 `Task N: end` 可讀時，用時寫 `用時 未記錄（補留）`。
- 匯出檔或 ledger 不見了（例如執行過 `git clean -fdx`）：用同一個相對路徑重新匯出，再依 `git log` 與 Plan 上的 Task 完成留言重建 ledger：第一行 `# SDD ledger — plan: .superpowers/sdd/E-<Plan 編號>-plan.md`，每個已完成的 Task 補一行 `Task N: complete (commits <a>..<b>)`。重建的 ledger 不補 `Task N: start`。不重建的話，上游會從 Task 1 重派。
