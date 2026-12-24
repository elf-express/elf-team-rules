# 派工前由 Eddie 選模型組合（派工模型卡）

（Eddie 2026-12-18 決定。正本是 Linear《流程步驟 2》「派工模型卡」，衝突時以 Linear 為準。）

**寫程式的模型和審 PR 的模型在同一張卡上一起選，配成一組**，之後照選的做到 PR 審查結束，中間不再問。

管統籌派的主線 Plan，以及 hotfix 單與版號單（2026-12-23 起不再有寫了 `修的組：`、派給試車組或修復組實作者的 Plan）。2026-12-23 起不再開小修正單，要 commit 的走 Spec／Plan（Linear《流程總覽》），照這裡出卡（`references/open-items.md`「決定 3 留下的待確認」）。hotfix 單與版號單也由統籌派工，派工前一樣出這張卡（Eddie 2026-12-24，`references/orca-hotfix-version-tickets.md`「派工與開工」）；下面寫「Plan」的地方，除了只講憑證、Spec 群組或疊加的句子，都包含這兩種單。

為什麼：

- 派工時沒有人問要用哪個模型，worker 就用預設值。2026-12-14 到 12-18 約 150 次派工，至少 99 次是同一個模型；Eddie 有好幾家可以換，卻要自己記得先講。
- 寫和審不能是同一個模型：合併前的審查只剩 PR 審查一道，同一個模型審不出自己共有的盲點（步驟 5-1）。先選寫的、事後才比對，撞到時程式已經寫好；一開始就成對選，就不會撞。

## 統籌：出卡

主線每張 Plan 與每張 hotfix 單、版號單的核准版描述必須恰有一行 `實作角色：`，值只能是 `Frontend implementer` 或 `Backend implementer`（API 也填 `Backend implementer`，Eddie 2026-12-24）。先依 `orca-roles.md` 核對指定角色，再選模型。主線派工後需拆單時，實作者停在安全點，將 Plan、版本、原因與證據交回 Dispatcher，由 Dispatcher 暫停全組並退回 Spec auditor，再由 Spec auditor 交 Spec drafting 拆單。

1. **時機**：hotfix 單與版號單沒有核准憑證，收到規格審計的「已核准，請派工」後出卡；Plan 收到交接卡、憑證 `verify` 通過後（不同台時先請實作者在目標機只 `verify`，回報 Plan、版本與結果；驗過才出卡、失敗退回規格審計；請驗不算派工，不提前建樹。`references/step-2-worktree.md` 第 ② 項），建 worktree 與派工之前，MUST 先有 Eddie 的選擇。他還沒選就不派，MUST NOT 用預設值或建議值代替。
2. **一份 PR 一題，一張卡選到底**：列出這個專案所有已核准、還沒派工的 Plan 與 hotfix 單、版號單，包含還在等前一張的，依相依順序排（先做的在前）。主線依規則 17 每張 Plan 各一份 PR、各一題，列明順序。全組交叉核對，每個審查模型都須避開全組所有實作模型。選完照順序一路派，輪到後面時不再問。已派工或已開工的不列；之後才核准的另出一張卡，只問新的，限還沒派工的群組或另一個 Spec。卡還開著時又有新核准的 Plan，換成一張包含全部未選題目的新卡。已派工的群組內拆補，先照規則 17「群組的受控拆分與退出」停組、整組重審、重核版本與憑證，再處理模型（待 Eddie 決定，`references/open-items.md` 第 13 項），不單張直接補派。
3. **選項是配好的組合，兩邊都 MUST 寫廠家與模型**：「<廠家> <模型> 寫／<廠家> <模型> 審」，例如「Claude `claude-opus-5-6` 寫／DeepSeek `deepseek-flash` 審」。只寫廠家不行：同一家有好幾個模型，Eddie 看不出選的是哪一個。同一家的不同模型各自是一個選項。群組可以每張用不同的寫，逐題選完後的彙總例如「E-32 Claude `claude-opus-5-6`、E-33 Codex `gpt-6.3-astra` 寫／DeepSeek `deepseek-flash` 審」。建議的放第一個，附一句理由（依下面的難度）。每題最多列 4 個最合適的，最後一項固定是「其他（直接打字）」，其他組合 Eddie 可以直接打字。
4. **會撞的組合 MUST NOT 列**：審的模型和全組任何一張寫的模型相同，就不列。比的是**模型本身**，不是工具名稱，也不是 id 字串：不同工具、不同來源可能跑同一個模型，id 寫法卻不同。去掉來源前綴後，對照查詢結果的 `label` 與版本；看不出是不是同一個模型時，當成相同，不列。例：dsh 的 `["deepseek-account","deepseek-flash"]`、`["deepseek-official","deepseek-flash"]` 和 codebuddy 的 `deepseek-v4.1-flash` 都是 DeepSeek-V4.1-Flash（2026-12-24 這台 Mac）。Eddie 打字選了會撞的組合時，告訴他哪裡撞，只重問那一題。寫的模型和發版審查相同時可以列，但要註明「選這個，發版審查要換模型」（elf-team-rule 規則 39）。
5. **可派工清單**：哪幾家可以寫、哪幾家可以審，由 Eddie 決定。每台電腦不同，所以記在統籌自己的記憶，不寫在本 skill，也不寫模型版本。每一項寫 `--agent` 的代號、可以寫還是可以審、用哪個模型；模型寫三種之一：「預設」（查詢結果裡 `isDefault` 為 true 的；同一個模型有好幾個來源時，以標 `isDefault` 的那個為準）、「系列」（例如 Sonnet：查詢結果裡同系列版本最新的）、「工具設定」（Orca 沒標預設或不支援 `--model` 的工具，讀工具自己的設定）；沒標預設、也讀不到工具設定時才寫固定 id。**每次出卡前先查，不用記憶裡的舊名稱**（Eddie 2026-12-24：「你要想一個辦法，能讓統籌找我目前orca中配置的模型有哪些，不然永遠要一直改，他可以用orca cil去查詢」）：在 worker 實際會跑的那一台跑 `orca agent installed` 與 `orca agent models --agent <代號> --json`，看 `result.models[]` 的 `id`、`label`、`isDefault`；遠端主機加 `--environment <名稱或 id>`，各台的預設可能不同。選項寫查到的實際模型 id。「工具設定」在那一台讀，只讀模型名稱那一欄、不輸出整個檔（裡面可能有金鑰）：codebuddy 是 `codebuddy config get model`，並確認這個 id 還在 Orca 列出的清單裡（`worker-start --help` 沒把 CodeBuddy 列為支援 `--model`，派工只給 `--agent`）；回「does not support --model at launch」的 qwen-code 是 `~/.qwen/settings.json` 的 `model.name`，opencode2 是 `~/.config/opencode/opencode.json` 的 `model`。只有這些情況先問 Eddie 再出卡：還沒有清單、固定 id 或系列已不在查詢結果裡、該查的查不到或讀不到、想用的工具不在清單裡；模型不明的不列進選項，並寫明原因。有安裝但不在清單的工具不列成選項，在卡片說明提一句。單純換版本不問，也不改規則或記憶。已選好或已派工的單維持原來的模型，不因查到新版而換。
6. **事先講過的不再問**：Eddie 已經說過某張單的組合（例如「E-291 用 codex 寫、deepseek 審」），那題不出，照他說的記；只說了寫的，就只問審的。他回「都用建議的」就是每一題都選建議的。
7. 指令（一個項目可以一次放多題，`--option` 的 `|` 後面是說明）：
   ```bash
   orca bot item set <n> --status needs-you --comment '<順序、每張的難度與依據、沒列出的模型與原因>' \
     --ask 'E-32（困難）匯率同步，疊加第 1 張，自己一份 PR。誰寫、誰審？' --option 'Claude claude-opus-5-6 寫／DeepSeek deepseek-flash 審 | <理由>' --option 'Codex gpt-6.3-astra 寫／DeepSeek deepseek-flash 審 | <說明>' --option '其他（直接打字） | 照 Eddie 寫的做' --recommended 1 \
     --ask 'E-33（簡單）匯率頁面，疊加第 2 張，等 E-32 交付，自己一份 PR。誰寫、誰審？' --option 'Codex gpt-6.3-astra 寫／DeepSeek deepseek-flash 審 | <理由>' --option 'Claude claude-opus-5-6 寫／DeepSeek deepseek-flash 審 | <說明>' --option '其他（直接打字） | 照 Eddie 寫的做' --recommended 1 \
     --ask 'E-40（中等）匯出報表，等 E-33 合併。誰寫、誰審？' --option 'Codex gpt-6.3-astra 寫／Qwen qwen3.8-max 審 | <理由>' --option 'Claude claude-opus-5-6 寫／Codex gpt-6.3-astra 審 | <說明>' --option '其他（直接打字） | 照 Eddie 寫的做' --recommended 1
   ```
   （廠家與模型只是示範，實際以出卡前照第 5 項查到的結果為準。E-32、E-33 同一個 Spec，依規則 17 各開一份 PR，所以各一題；2026-12-23 以前的範例把它們寫成同一份 PR，已改。）沒有選項卡可用時，用文字依同樣的順序列出，請他寫「單號＋組合」。Eddie 只打廠家、沒寫模型時，那一家在清單裡只有一項就用那一項查到的模型；有好幾項就問他是哪一個。只回答一部分時，答過的照記，沒答的再問一次。一張卡最多 5 題（實際用過的上限），超過就照順序分批，前一張答完再出下一張；同時出兩張時，新的題目會取代還沒答的舊題目。
8. **記錄**：每張 Plan、hotfix 單與版號單的「已派工」留言加兩行；Eddie 選了、還沒輪到派的，先記在統籌自己的項目裡。交給實作者的 handoff 也寫同樣兩行：
   ```
   實作模型：<代理程式>（<模型>），Eddie 選，YYYY-MM-DD HH:mm
   審查模型：<代理程式>（<模型>），Eddie 選，YYYY-MM-DD HH:mm
   ```
   `<模型>` 寫出卡前查到的實際模型 id，不寫「預設」或系列名稱。

## 判斷每張 Plan 的難度

統籌出卡前讀完每張 Plan（含 hotfix 單與版號單）的描述，逐張標難度，寫在那一題的題目或選項說明裡，並用一句話寫出依據（例：「困難：有資料庫遷移，估點 8」）。**由上往下看，先符合哪一級就是哪一級**：

| 難度 | 符合任一項 | 建議組合 |
|---|---|---|
| 困難 | 估點 8 以上；資料庫結構或資料遷移；登入、權限、金鑰等安全相關；並行或交易；改到對外介面或多個專案；要實作者自己做設計判斷；同類的單先前被退回 3 次以上 | 清單裡最強的寫，另一家最強的審 |
| 中等 | 估點 4–7；改動跨前後端或三個以上模組；要新寫整組測試 | 一般的寫，另一家審 |
| 簡單 | 以上都不符合（估點 1–3）：範圍小、做法在計畫裡已寫清楚 | 清單裡較便宜的寫，另一家審 |

- 群組裡每張各標各的。每張 Plan 各開一份 PR、各自審（規則 17），所以審的模型依**那一張**的難度選；仍 MUST 避開全組所有實作模型（「統籌：出卡」第 2 項）。（2026-12-23 以前整組在一份整合 PR 審，審的模型依最難的那一張選。）
- 難度只用來排建議，不限制 Eddie 選什麼，也不改估點。他說「這張比較難」就照他的。
- 計畫沒有估點、或內容不足以判斷時，寫「難度無法判斷：<缺什麼>」，建議照困難給，不猜。
- 門檻是 2026-12-18 先訂的起點，還沒有用實際結果校正；Eddie 覺得不準就改這張表。

## 實作者：照選的派

1. 開 worker 時 MUST 明確指定：`orca orchestration worker-start … --agent <代理程式> --model <模型>`。該工具不支援 `--model` 時（`worker-start --help` 有列哪些支援；寫明 zcode 等其他工具用自己的設定）只給 `--agent`。
2. handoff 沒有這兩行時，不自己決定，退回統籌（統籌不在 `orca bot list` 時先請文件維護出卡建立）。規格審計一律交統籌，不再直接通知實作者開工，所以沒有「自己問 Eddie 誰寫、誰審」的路線（Eddie 2026-12-20）。
3. 開好後照下面「核對實際模型」核對。
4. 修正 PR 審查的意見、重開 worker，都用同一個選擇。worker 再派的隊友仍照隊友規則的「模型級別」，在同一家裡選；「換更強的模型」也限同一家。隊友用的模型 MUST NOT 和審查模型相同。
5. 送 PR 審查的 handoff 寫明審查模型，並列出每張 Plan（含 hotfix 單與版號單）實際寫過程式的全部模型，含隊友與修正時用的。

## PR 審查：照選的審

1. 讀單上的「審查模型：」，草稿審查每一輪與最終複審都用它：
   - **就是 PR 審查自己的代理程式與模型**：自己審，但每一輪開始前先確認自己現在跑的真的是它。查得到就比對；查不到就看統籌出卡時依「可派工清單」裡 PR 審查那一項、在 PR 審查那一台查到的模型 id（交接沒附就問統籌），與「審查模型：」相同才審，並在審查留言寫「模型依出卡時的查詢，未能自行確認」。查不到、或不相同，視同確認不了：不審，先問 Eddie。為什麼：單上寫的是派工當時選的，PR 審查中途可能換過模型。Eddie 換 PR 審查用的工具或系列時，要一併告訴統籌改清單；只換版本不用。
   - **是別的**：用 `orca orchestration worker-start --worktree path:<唯讀 worktree> --agent <代理程式> [--model <模型>]` 開一個**只審不改**的 worker，交給它 PR 連結、head 的完整 SHA、Spec 與 Plan 單號（hotfix 單與版號單給那張單的單號），以及 `pr-review-checklist` 的內容。唯讀 worktree 照 `references/step-2-worktree.md` 第 4 項「試車員的唯讀 worktree」建，停在 PR 的 head，名稱改用 `e-<單號>-review-pr<PR>`、暫時分支 `test/e-<單號>-review-pr<PR>`、`--setup skip`；PR 有新提交就切到新的 SHA，不另開一個，發版後由 `release-cleanup` 清。為什麼要 worktree：審查要讀呼叫端與測試，只看 diff 不夠。MUST NOT 把它放進實作的 worktree（elf-team-rule 規則 31）。開好後 MUST 照下面「核對實際模型」核對，對不上就停掉、告訴統籌，不拿它的結果當審查。它把結果回報給 PR 審查，自己不留言、不推送、不合併。
2. PR 審查把結果**原樣**貼到 PR，寫明實際審查的模型，不刪減、不降級；自己另外看到的問題可以加，標明是誰看的。退回次數、交接、合併卡都仍由 PR 審查做。
3. **開始審之前核對一次**：審查模型不等於 handoff 列出的任何一個寫過程式的模型（比法同「統籌：出卡」第 4 項）。相同就不審，告訴 Eddie 是哪一張、哪個模型。照卡上選的做不會發生；這一步擋的是中途換過模型。寫過程式的模型有任何一張沒記錄，就先問實作者，不假設不同。
4. 單上沒有「審查模型：」時不審，先請統籌補齊，補好後照第 3 項核對與所有實作模型不同（Linear《流程步驟 5》第一段第 2 點）；確認不了自己的模型時視同相同，先問 Eddie。為什麼：代理程式不一定答得出自己的模型（`references/open-items.md`「模型級別對應的模型名稱」：2026-10-22 三個 Codex 子代理都只回報「無法確認」）。

## 核對實際模型

worker 開好後跑 `orca orchestration worker-show --dispatch <id> --json`，看 `result.settings.runtime.model`：

- **有值**：與選的相同才繼續；不同就停掉這個 worker，告訴統籌（單上的模型不是 Eddie 在派工模型卡上選的，告訴 Eddie）。
- **沒有這個欄位**（實測 `dsh`、`qwen-code` 都沒有；不支援 `--model`、只給 `--agent` 的工具如 zcode，不論有沒有這個欄位都先看出卡時查到的）：以出卡時查到、寫在單上的模型 id 為準（「工具設定」的工具是從它自己的設定讀到的值），單上寫「模型依出卡時的查詢，Orca 未回報」（只給 `--agent` 的再寫明「用工具自己的設定」），繼續。出卡時沒查到它的模型，就先停掉 worker，在單上寫「實際模型未確認」，問 Eddie，記下後才重新開。

## 選的用不了

啟動失敗、額度用完、連續失敗到要換一家時：停下，在單上留言原因並回報統籌。統籌只對這一份 PR 重新出題（寫和審一起重選，已經寫過程式的模型也要避開），MUST NOT 自行換一家。換了之後在單上補新的兩行。

## 依據

2026-12-18 在 Eddie 的電腦查證：

- `orca bot item set --help`：「several --ask in one set are fine, each with its own options, and each waits for its own answer」，用法列出每個 `--ask` 可帶多個 `--option <label>[ | <detail>]` 與 `--recommended <n>`。
- 一張卡多題已實際使用：這台電腦的機器人項目紀錄裡有 69 次一張卡多題（例：UIUX 設計師在 E-555 一次問 4 題），最多一張 5 題、每題 4 個選項。新題目會取代沒答的舊題目：「A new set of questions replaces any earlier ones still unanswered」。題目一行、140 字元以內、以問號結尾（同一份 `--help`）。
- `orca orchestration worker-start --help`：`--model` 支援 Claude、Codex、Copilot、Cursor、Antigravity、Grok、Muse、OMP、OpenCode（有條件）、Pi、dsh；「Other agents, including zcode, launch with the model from their own config」。
- `orca orchestration worker-show --dispatch <id> --json` 實際輸出：claude 為 `result.settings.runtime` ＝ `{"source": "admitted", "model": "claude-opus-5-5", "effort": "medium"}`，codex 的 `model` 為 `gpt-6.3-astra`；dsh 與 qwen-code 的派工沒有這個欄位。
- 2026-12-24 在這台 Mac 實測 `orca agent installed` 與 `orca agent models --agent <代號> --json`：claude 17 個、預設 `claude-opus-5-6`；codex 9 個、預設 `gpt-6.3-astra`；dsh 在 Eddie 同日設好預設後列 5 個、預設 `["deepseek-account","deepseek-flash"]`（id 是來源加模型的兩段寫法，同一個模型另有 `deepseek-official` 來源）；codebuddy 列 24 個、沒標預設，回傳的 `listingNamesConfiguredModel` 是 false，`codebuddy config get model` 得到 `hy4std`，在清單裡；qwen-code、opencode2、zcode 回「Agent … does not support --model at launch.」，讀設定檔的那一欄得到 `qwen3.8-max` 與 `zhipuai-coding-plan/glm-5.4`。文件維護同日查兩台遠端主機：一台的 claude 預設是 `claude-opus-5-5`，和這台不同；另一台的 claude 回「The provider did not return a model listing」（這兩台本 PR 沒有重跑，也還沒設 dsh、codebuddy 的預設）。

## 尚未實測

- 在遠端主機用 `--environment` 查模型、讀工具設定，只由文件維護在兩台遠端主機查過 claude，其他工具與統籌實際出卡還沒走過。
- `settings.runtime.model` 是 Orca 啟動時採用的值；供應商端實際回應的模型是否相同，沒有獨立驗證過。

- 派工模型卡本身還沒出過；只回答一部分時收到的內容也還沒看過。
- 由 PR 審查開審查 worker（含建唯讀 worktree）還沒實際跑過。
- 難度表的門檻還沒用實際結果校正。
- zcode 當審查 worker 還沒跑過；依 `worker-start --help` 它用自己的設定決定模型。
