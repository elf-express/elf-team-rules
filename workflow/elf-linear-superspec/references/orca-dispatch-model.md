# 派工模型：照難度固定組合，必要時才出派工模型卡

（規則以 elf-team-rules 與 elf-team-tools 為準，Linear《流程步驟 2》「派工模型」只描述過程，兩邊不一致時以這兩個 repo 為準，Eddie 2026-12-28。）

> **YouTrack 新單**（Eddie 2026-12-31，`elf-superspec` 的 `references/standard-flow.md` 第五段）：統籌確認相依順序，可並行的同時派工；實作者開工時向統籌回報開工，遇到阻塞立即回報，統籌判斷阻塞原因並協調。本檔的派工模型、照點數追進度、1 小時與「收到副本」新單照舊，寫「Linear」的地方讀成同一個 YouTrack 專案。

**照難度套固定組合，寫程式的模型和審 PR 的模型配成一組**，之後照這一組做到 PR 審查結束，中間不再問。Eddie 2026-12-25（統籌的 item 1257）選「照難度固定」，選項說明：「困難和中等用 Claude 當時的預設 Opus 寫，簡單用最新 Sonnet 寫；都由 DeepSeek 最新 Flash 審」；卡上另寫：「核准、驗過憑證就直接派，單子不再停在我這關。你隨時可以指定別的組合；審查模型和寫的相同、或模型不能用時，我還是會問。」這取代 2026-12-24 的「兩種都一樣，派工前請我選模型」（item 986）。

管統籌派的主線 Plan，以及 hotfix 單與版號單（`references/orca-hotfix-version-tickets.md`「派工與開工」）。不再開小修正單，要 commit 的走 Spec／Plan（`references/open-items.md`「決定 3 留下的待確認」）。下面寫「Plan」的地方，除了只講憑證、Spec 群組或疊加的句子，都包含這兩種單。

為什麼：

- 派工時沒有人指定模型，worker 就用預設值，幾乎都派給同一個模型。
- 寫和審不能是同一個模型：合併前的審查只剩 PR 審查一道，同一個模型審不出自己共有的盲點（步驟 5-1）。派工前就成對定好，撞到時程式還沒寫。

## 固定組合

| 難度 | 寫 | 審 |
|---|---|---|
| 困難、中等 | Claude 當時的預設 Opus | `dsh` 最新的 DeepSeek Flash |
| 簡單 | 最新的 Claude Sonnet | `dsh` 最新的 DeepSeek Flash |

1. **時機**：hotfix 單與版號單沒有核准憑證，收到規格審計的「已核准，請派工」後；Plan 收到交接卡、憑證 `verify` 通過後（不同台時先請實作者在目標機只 `verify`，回報 Plan、版本與結果；驗過才定模型、失敗退回規格審計；請驗不算派工，不提前建樹。`references/step-2-worktree.md` 第 ② 項）。核准、憑證、相依三個門檻都照舊，一個都不放寬。
2. **定模型就派**：統籌照下面「判斷每張 Plan 的難度」標難度，在 worker 實際會跑的那一台照「統籌：查模型」查出這一組的實際模型 id，相依成立就建 worktree、派工，不等 Eddie。難度與依據寫在統籌的項目或「已派工」留言。
3. **不換的**：Eddie 已經選過的單維持原選；已派工的不動。例外只有 DeepSeek Flash 下架（Eddie 2026-12-25，統籌的 item 1253：選「都換成 deepseek-flash」，選項說明「之後選過的 DeepSeek Flash 下架也自動換最新的」）：單上的審查模型是 DeepSeek Flash（固定組合或 Eddie 選的都算），而那個版本已經不在查詢結果裡時，統籌直接換成當時最新的 DeepSeek Flash，不出卡，在單上補一行新的「審查模型：」並寫明原因。換之前仍 MUST 核對它和全組所有實作模型不同，相同就照下一節第 ① 種出卡。啟動失敗、額度用完或其他模型不能用，不算這個例外。Eddie 對某張單另外指定完整的組合（例如「E-291 用 codex 寫、deepseek 審」），照他說的記，不出卡；只說了一半就是下一節第 ③ 種。
4. **記錄**：每張 Plan、hotfix 單與版號單的「已派工」留言加兩行；定好、還沒輪到派的，先記在統籌自己的項目裡。交給實作者的 handoff 也寫同樣兩行：
   ```
   實作模型：<代理程式>（<模型>），Eddie 選（固定組合，item 1257），YYYY-MM-DD HH:mm
   審查模型：<代理程式>（<模型>），Eddie 選（固定組合，item 1257），YYYY-MM-DD HH:mm
   ```
   出卡選的（下一節）維持原寫法：
   ```
   實作模型：<代理程式>（<模型>），Eddie 選，YYYY-MM-DD HH:mm
   審查模型：<代理程式>（<模型>），Eddie 選，YYYY-MM-DD HH:mm
   ```
   Eddie 事先說完整的照出卡選的寫法記。`<模型>` 寫派工前查到的實際模型 id，不寫「預設」或系列名稱。

## 統籌：什麼時候才出派工模型卡

只有這三種情況，那一張單才出卡，Eddie 選了才派；其他的照固定組合直接派：

- ① 審查模型和同組任何實作模型相同（比法見下面第 4 項）。
- ② 組合裡的模型不能用：查不到、讀不到、啟動失敗、額度用完；Claude 的預設不是 Opus、無法判斷用哪個，也算這一種。審查模型的 DeepSeek Flash 下架不算，照「固定組合」第 3 項的例外直接換最新的。
- ③ Eddie 對那張單另外指定，但只說了一半，還要問另一半（只說了寫的，就只問審的）。

每張 Plan、hotfix 單與版號單只屬於一類（前端、後端、DB）、只指定一位實作者，規則見 `orca-roles.md`「主線」。先核對類別與角色，不符就退回規格審計，再定模型。派工後計劃與實際不符或要拆單時，照 `references/step-4-execution.md`「計劃與實際不符（少見狀況）」。

1. **時機**：同上面「固定組合」第 1 項，建 worktree 與派工之前出卡。需要出卡的那一張，MUST 先有 Eddie 的選擇；他還沒選就不派那一張，MUST NOT 用預設值、建議值或固定組合代替。
2. **只列需要出卡的單，一份 PR 一題**：只列符合上面三種情況、還沒派工的 Plan 與 hotfix 單、版號單，依相依順序排（先做的在前）。主線依規則 17 每張 Plan 各一份 PR、各一題，列明順序。全組交叉核對，每個審查模型都須避開全組所有實作模型（含照固定組合直接派的）。選完照順序派，輪到時不再問。已派工或已開工的不列；卡還開著時又有新的單需要出卡，換成一張包含全部未選題目的新卡。已派工的群組內拆補，先照 `references/step-4-execution.md`「計劃與實際不符（少見狀況）」只停那一張、由規格草擬改、規格審計再審並重建憑證，再處理模型（待 Eddie 決定，`references/open-items.md` 第 13 項），不單張直接補派。
3. **選項是配好的組合，兩邊都 MUST 寫廠家與模型**：「<廠家> <模型> 寫／<廠家> <模型> 審」，例如「Claude `claude-opus-5-6` 寫／DeepSeek `deepseek-flash` 審」。只寫廠家不行：同一家有好幾個模型，Eddie 看不出選的是哪一個。同一家的不同模型各自是一個選項。群組可以每張用不同的寫，逐題選完後的彙總例如「E-32 Claude `claude-opus-5-6`、E-33 Codex `gpt-6.3-astra` 寫／DeepSeek `deepseek-flash` 審」。建議的放第一個，附一句理由（依下面的難度，最接近固定組合的優先）。每題最多列 4 個最合適的，最後一項固定是「其他（直接打字）」，其他組合 Eddie 可以直接打字。
4. **會撞的組合 MUST NOT 列**：審的模型和全組任何一張寫的模型相同，就不列。比的是**模型本身**，不是工具名稱，也不是 id 字串：不同工具、不同來源可能跑同一個模型，id 寫法卻不同。去掉來源前綴後，對照查詢結果的 `label` 與版本；看不出是不是同一個模型時，當成相同，不列。例：dsh 的 `["deepseek-account","deepseek-flash"]`、`["deepseek-official","deepseek-flash"]` 和 codebuddy 的 `deepseek-v4.1-flash` 都是 DeepSeek-V4.1-Flash。Eddie 打字選了會撞的組合時，告訴他哪裡撞，只重問那一題。寫的模型和發版審查相同時可以列，但要註明「選這個，發版審查要換模型」（elf-team-rule 規則 39）。
5. 指令（一個項目可以一次放多題，`--option` 的 `|` 後面是說明）：
   ```bash
   orca bot item set <n> --status needs-you --comment '<出卡原因（三種之一）、順序、每張的難度與依據、沒列出的模型與原因>' \
     --ask 'E-32（困難）匯率同步，固定組合的 Opus 查不到，疊加第 1 張，自己一份 PR。誰寫、誰審？' --option 'Claude claude-opus-5-6 寫／DeepSeek deepseek-flash 審 | <理由>' --option 'Codex gpt-6.3-astra 寫／DeepSeek deepseek-flash 審 | <說明>' --option '其他（直接打字） | 照 Eddie 寫的做' --recommended 1 \
     --ask 'E-40（中等）匯出報表，Eddie 指定 Codex 寫、沒說審的，等 E-33 合併。誰審？' --option 'Codex gpt-6.3-astra 寫／DeepSeek deepseek-flash 審 | <理由>' --option 'Codex gpt-6.3-astra 寫／Qwen qwen3.8-max 審 | <說明>' --option '其他（直接打字） | 照 Eddie 寫的做' --recommended 1
   ```
   （廠家與模型只是示範，實際以出卡前照「統籌：查模型」查到的結果為準。）沒有選項卡可用時，用文字依同樣的順序列出，請他寫「單號＋組合」。Eddie 只打廠家、沒寫模型時，那一家在清單裡只有一項就用那一項查到的模型；有好幾項就問他是哪一個。只回答一部分時，答過的照記，沒答的再問一次。他回「都用建議的」就是每一題都選建議的。一張卡最多 5 題（實際用過的上限），超過就照順序分批，前一張答完再出下一張；同時出兩張時，新的題目會取代還沒答的舊題目。

## 統籌：查模型

**可派工清單**：哪幾家可以寫、哪幾家可以審，由 Eddie 決定。每台電腦不同，所以記在統籌自己的記憶，不寫在本 skill，也不寫模型版本。每一項寫 `--agent` 的代號、可以寫還是可以審、用哪個模型；模型寫三種之一：「預設」（查詢結果裡 `isDefault` 為 true 的；同一個模型有好幾個來源時，以標 `isDefault` 的那個為準）、「系列」（例如 Sonnet：查詢結果裡同系列版本最新的）、「工具設定」（Orca 沒標預設或不支援 `--model` 的工具，讀工具自己的設定）；沒標預設、也讀不到工具設定時才寫固定 id。固定組合的三個模型就是清單裡的 claude「預設」（要是 Opus）、claude「系列」Sonnet 與 dsh「系列」DeepSeek Flash。

**每次派工或出卡前先查，不用記憶裡的舊名稱**：在 worker 實際會跑的那一台跑 `orca agent installed` 與 `orca agent models --agent <代號> --json`，看 `result.models[]` 的 `id`、`label`、`isDefault`；遠端主機加 `--environment <名稱或 id>`，各台的預設可能不同。寫查到的實際模型 id。「工具設定」在那一台讀，只讀模型名稱那一欄、不輸出整個檔（裡面可能有金鑰）：codebuddy 是 `codebuddy config get model`，並確認這個 id 還在 Orca 列出的清單裡（`worker-start --help` 沒把 CodeBuddy 列為支援 `--model`，派工只給 `--agent`）；回「does not support --model at launch」的 qwen-code 是 `~/.qwen/settings.json` 的 `model.name`，opencode2 是 `~/.config/opencode/opencode.json` 的 `model`。只有這些情況先問 Eddie 再出卡：還沒有清單、固定 id 或系列已不在查詢結果裡、該查的查不到或讀不到、想用的工具不在清單裡；模型不明的不列進選項，並寫明原因。有安裝但不在清單的工具不列成選項，在卡片說明提一句。單純換版本不問，也不改規則或記憶。已定好或已派工的單維持原來的模型，不因查到新版而換。

## 判斷每張 Plan 的難度

統籌派工前讀完每張 Plan（含 hotfix 單與版號單）的描述，逐張標難度，用一句話寫出依據（例：「困難：有資料庫遷移，估點 8」），寫在統籌的項目或「已派工」留言；出卡時寫在那一題的題目或選項說明裡。**由上往下看，先符合哪一級就是哪一級**：

| 難度 | 符合任一項 | 固定組合 |
|---|---|---|
| 困難 | 估點 8 以上；資料庫結構或資料遷移；登入、權限、金鑰等安全相關；並行或交易；改到對外介面或多個專案；要實作者自己做設計判斷；同類的單先前被退回 3 次以上 | Claude 當時的預設 Opus 寫／`dsh` 最新的 DeepSeek Flash 審 |
| 中等 | 估點 4–7；改動跨前後端或三個以上模組；要新寫整組測試 | Claude 當時的預設 Opus 寫／`dsh` 最新的 DeepSeek Flash 審 |
| 簡單 | 以上都不符合（估點 1–3）：範圍小、做法在計畫裡已寫清楚 | 最新的 Claude Sonnet 寫／`dsh` 最新的 DeepSeek Flash 審 |

- 群組裡每張各標各的，每張 Plan 各開一份 PR、各自審（規則 17）；審的模型仍 MUST 避開全組所有實作模型，撞到就照上一節第 ① 種出卡。
- 難度決定用哪一組，不改估點。Eddie 說「這張比較難」就照他的；他指定別的組合照上面「固定組合」第 3 項。
- 計畫沒有估點、或內容不足以判斷時，當成困難，依據寫「難度無法判斷：<缺什麼>」，不猜。
- 門檻是先訂的起點，還沒有用實際結果校正；Eddie 覺得不準就改這張表。

## 實作者：照選的派

1. 開 worker 時 MUST 明確指定：`orca orchestration worker-start … --agent <代理程式> --model <模型>`。該工具不支援 `--model` 時（`worker-start --help` 有列哪些支援；寫明 zcode 等其他工具用自己的設定）只給 `--agent`。
2. handoff 沒有這兩行時，不自己決定，退回統籌（統籌不在 `orca bot list` 時先請文件維護出卡建立）。規格審計一律交統籌，不直接通知實作者開工，所以沒有「自己問 Eddie 誰寫、誰審」的路線。
3. 開好後照下面「核對實際模型」核對。
4. 修正 PR 審查的意見、重開 worker，都用同一個選擇。worker 再派的隊友仍照隊友規則的「模型級別」，在同一家裡選；「換更強的模型」也限同一家。隊友用的模型 MUST NOT 和審查模型相同。
5. 送 PR 審查的 handoff 寫明審查模型，並列出每張 Plan（含 hotfix 單與版號單）實際寫過程式的全部模型，含隊友與修正時用的。

## PR 審查：照選的審

1. 讀單上的「審查模型：」，PR 審查每一輪都用它：
   - **就是 PR 審查自己的代理程式與模型**：自己審，但每一輪開始前先確認自己現在跑的真的是它。查得到就比對；查不到就看統籌派工前依「可派工清單」裡 PR 審查那一項、在 PR 審查那一台查到的模型 id（交接沒附就問統籌），與「審查模型：」相同才審，並在審查留言寫「模型依派工前的查詢，未能自行確認」。查不到、或不相同，視同確認不了：不審，先問 Eddie。為什麼：單上寫的是派工當時選的，PR 審查中途可能換過模型。Eddie 換 PR 審查用的工具或系列時，要一併告訴統籌改清單；只換版本不用。
   - **是別的**：用 `orca orchestration worker-start --worktree path:<唯讀 worktree> --agent <代理程式> [--model <模型>]` 開一個**只審不改**的 worker，交給它 PR 連結、head 的完整 SHA、Spec 與 Plan 單號（hotfix 單與版號單給那張單的單號），以及 `pr-review-checklist` 的內容。唯讀 worktree 照 `references/step-2-worktree.md` 第 4 項「試車員的唯讀 worktree」建，停在 PR 的 head，名稱改用 `e-<單號>-review-pr<PR>`、暫時分支 `test/e-<單號>-review-pr<PR>`、`--setup skip`；PR 有新提交就切到新的 SHA，不另開一個，發版後由 `release-cleanup` 清。為什麼要 worktree：審查要讀呼叫端與測試，只看 diff 不夠。MUST NOT 把它放進實作的 worktree（elf-team-rule 規則 31）。開好後 MUST 照下面「核對實際模型」核對，對不上就停掉、告訴統籌，不拿它的結果當審查。它把結果回報給 PR 審查，自己不留言、不推送、不合併。
2. PR 審查把結果**原樣**貼到 PR，寫明實際審查的模型，不刪減、不降級；自己另外看到的問題可以加，標明是誰看的。退回次數、交接、合併卡都仍由 PR 審查做。
3. **開始審之前核對一次**：審查模型不等於 handoff 列出的任何一個寫過程式的模型（比法同「統籌：什麼時候才出派工模型卡」第 4 項）。相同就不審，告訴 Eddie 是哪一張、哪個模型。照固定組合或卡上選的做不會發生；這一步擋的是中途換過模型。寫過程式的模型有任何一張沒記錄，就先問實作者，不假設不同。
4. 單上沒有「審查模型：」時不審，先請統籌補齊，補好後照第 3 項核對與所有實作模型不同（Linear《流程步驟 5》第一段第 2 點）；確認不了自己的模型時視同相同，先問 Eddie。為什麼：代理程式不一定答得出自己的模型（`references/open-items.md`「模型級別對應的模型名稱」）。

## 核對實際模型

worker 開好後跑 `orca orchestration worker-show --dispatch <id> --json`，看 `result.settings.runtime.model`：

- **有值**：與選的相同才繼續；不同就停掉這個 worker，告訴統籌（單上的模型不是照固定組合定的或 Eddie 在派工模型卡上選的，告訴 Eddie）。
- **沒有這個欄位**（實測 `dsh`、`qwen-code` 都沒有；不支援 `--model`、只給 `--agent` 的工具如 zcode，不論有沒有這個欄位都先看派工前查到的）：以派工前查到、寫在單上的模型 id 為準（「工具設定」的工具是從它自己的設定讀到的值），單上寫「模型依派工前的查詢，Orca 未回報」（只給 `--agent` 的再寫明「用工具自己的設定」），繼續。派工前沒查到它的模型，就先停掉 worker，在單上寫「實際模型未確認」，問 Eddie，記下後才重新開。

## 選的用不了

啟動失敗、額度用完、連續失敗到要換一家時：停下，在單上留言原因並回報統籌。這是「統籌：什麼時候才出派工模型卡」第 ② 種：統籌只對這一份 PR 出卡重新出題（寫和審一起重選，已經寫過程式的模型也要避開），MUST NOT 自行換一家。換了之後在單上補新的兩行。審查模型的 DeepSeek Flash 下架（查詢結果裡沒有）不在這一節：統籌照「固定組合」第 3 項換成最新的 DeepSeek Flash，不出卡。

## 依據

2026-12-18 在 Eddie 的電腦查證：

- `orca bot item set --help`：「several --ask in one set are fine, each with its own options, and each waits for its own answer」，用法列出每個 `--ask` 可帶多個 `--option <label>[ | <detail>]` 與 `--recommended <n>`。
- 一張卡多題已實際使用：這台電腦的機器人項目紀錄裡有 69 次一張卡多題（例：UIUX 設計師在 E-555 一次問 4 題），最多一張 5 題、每題 4 個選項。新題目會取代沒答的舊題目：「A new set of questions replaces any earlier ones still unanswered」。題目一行、140 字元以內、以問號結尾（同一份 `--help`）。
- `orca orchestration worker-start --help`：`--model` 支援 Claude、Codex、Copilot、Cursor、Antigravity、Grok、Muse、OMP、OpenCode（有條件）、Pi、dsh；「Other agents, including zcode, launch with the model from their own config」。
- `orca orchestration worker-show --dispatch <id> --json` 實際輸出：claude 為 `result.settings.runtime` ＝ `{"source": "admitted", "model": "claude-opus-5-5", "effort": "medium"}`，codex 的 `model` 為 `gpt-6.3-astra`；dsh 與 qwen-code 的派工沒有這個欄位。
- 2026-12-24 在 Eddie 的 Mac 實測 `orca agent installed` 與 `orca agent models --agent <代號> --json`：claude、codex 都有標 `isDefault` 的預設；dsh 的 id 是來源加模型的兩段寫法（同一個模型另有 `deepseek-official` 來源）；codebuddy 沒標預設，回傳的 `listingNamesConfiguredModel` 是 false，`codebuddy config get model` 讀得到、也在清單裡；qwen-code、opencode2、zcode 回「Agent … does not support --model at launch.」，要讀設定檔的那一欄。兩台遠端主機只查過 claude：一台的預設和這台不同，另一台回「The provider did not return a model listing」。

## 尚未實測

- 在遠端主機用 `--environment` 查模型、讀工具設定，只由文件維護在兩台遠端主機查過 claude，其他工具與統籌實際出卡還沒走過。
- `settings.runtime.model` 是 Orca 啟動時採用的值；供應商端實際回應的模型是否相同，沒有獨立驗證過。

- 派工模型卡已出過，Eddie 在卡上選過（例：E-631 的「已派工」留言 525232f7 寫「Eddie 選，2026-12-24 18:01」）；只回答一部分時收到的內容還沒看過。
- 固定組合（2026-12-25 起）只派過 E-633 一張（本機 macOS，2026-12-25 08:12，Claude `claude-opus-5-6` 寫、DeepSeek `deepseek-flash` 審，統籌的 item 1258），簡單那一組還沒派過；Claude 的預設換成不是 Opus 時會不會被統籌認出來，還沒遇過。
- 由 PR 審查開審查 worker（含建唯讀 worktree）還沒實際跑過。
- 難度表的門檻還沒用實際結果校正。
- zcode 當審查 worker 還沒跑過；依 `worker-start --help` 它用自己的設定決定模型。

## 照點數追進度

統籌派工後照 Plan 的 estimate 追進度，3 點約 3 小時（Eddie 2026-12-28）。從「已派工」起算，到實作者交試車員（有相依的，到開草稿 PR 通知下一家）為止；起訖是我們定的。超過時，統籌先問實作者一次；再過同樣的時間還沒進展，告訴 Eddie。不要實作者先交第一步的證據，也不叫它停下。hotfix 單與版號單一樣。

交出去之後也由統籌追（Eddie 2026-12-29：「由統籌一起追，試車員和 PR 審查各 1 小時」）：試車員或 PR 審查回了「收到」之後，各有 1 小時交出結果（試車員的「試車報告」，PR 審查的「審查退回」或「審查通過」）。起算時間看統籌收到「收到副本：<原 subject>」的時間（試車員與 PR 審查回「收到」時用會叫醒統籌的交接訊息另送，內文只寫幾點回的「收到」；統籌只記時間、不回「收到」，不算交接；重複通知回的「收到，處理中」「收到，已審過」不送、不重新起算，`references/orca-handoff.md`），被退回、重送之後重新起算，每次重送對方回「收到」後再算 1 小時（Eddie 2026-12-29）；超過時，統籌先問它一次，再過 1 小時還沒有結果，就告訴 Eddie（Eddie 2026-12-29 在卡上選：「可以：從回「收到」起算，超過先問一次，再過同樣時間告訴我」）。送件者（實作者或試車員）照 `references/orca-handoff-pr.md`「等審查結果」，收到之後不另外計時。
