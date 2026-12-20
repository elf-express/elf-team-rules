# 機器人交接的共同規則

（規則原文自 `orca-roles.md` 搬出，沒有改內容。正本是 Linear 文件，衝突時以 Linear 為準。）規格草擬與規格審計、實作者與 PR 審查，以及其他機器人之間的交接都照這份。誰在什麼時機交給誰、subject 寫什麼，見 `references/orca-handoff-spec.md` 與 `references/orca-handoff-pr.md`。

兩個機器人之間的每一次換手是自動化，MUST 在 5 分鐘內完成（Eddie 原訂 3 分鐘，同日放寬為 5 分鐘），不經 Eddie 轉交。對方沒回應時最多通知 3 次，所以交接中斷時最晚 15 分鐘就會交到統籌手上（見下面「交接卡住先找統籌」），統籌也沒回應時 Eddie 最晚約 20 分鐘會知道。Eddie 把關的地方不變（PR 審查的合併卡、發版審查的發版卡）。

交出的一方在這一棒的最後 MUST 依序做完四步，對方回了「收到」才算交出：

1. 在單上留下表中的留言（`orca-handoff-spec.md`、`orca-handoff-pr.md` 的表）（紀錄）。
2. 叫醒對方：`orca orchestration send --to "bot:<對方的英文名稱>" --type handoff --chat new --subject "<subject，見 orca-handoff-spec.md 或 orca-handoff-pr.md 的表>" --body "<單的連結，以及要對方做什麼>"`。對方名稱以 `orca bot list` 列出的為準（例：`bot:Spec auditor`、`bot:Spec drafting`）。每次交接 MUST 用 `--chat new`，在對方開一個以 subject 為標題的新對話（Eddie 2026-12-17）：不送進對方的 Home Chat，因為 Home Chat 可能正在做別的單，交接會插進進行中的對話。（名稱照 `references/orca-roles.md`「Orca 上的名稱」，大小寫與空格照抄）
3. 確認指令回傳了 message ID。
4. 等對方回應：`orca orchestration check --wait --timeout-ms 300000`，等對方對這則訊息的回覆。5 分鐘內沒有回覆，就再送一次同樣的 handoff（同一個 subject，body 開頭加「第 2 次通知」），送進第 1 次開出的那個對話：用 `orca bot chats --bot <對方名稱>` 找標題等於這個 subject 的對話，以 `--chat <它的 id>` 送；找不到才再用 `--chat new`，再等 5 分鐘；仍沒有就送第 3 次。連續通知 3 次、第 3 次之後 5 分鐘仍沒有回覆，就不再送，以「交接無回應」交給統籌並停下（見「交接卡住先找統籌」；Eddie 2026-12-20，原為直接通知 Eddie）。

被叫醒的一方 MUST 先回應，再做事：第一個動作是 `orca orchestration reply --id <收到的 message ID> --body "收到：<subject>"`，之後才讀單、開始這一棒。同一張單收到第 2、3 次通知時，已經在做就只回「收到，處理中」，不重做。

**subject 的次數**：同一張單會退回、重送不只一次，所以退回與重送的 subject MUST 帶「（第 N 次）」，N 是單上這一種留言（`規格退回（`、`計畫退回（`、`重送：規格`、`重送：計畫`）的則數，含剛留的這一則；Plan 群組列出多張時取其中最大的 N。其他 subject 在同一張單上要再用一次時（例：計畫改成 v2 後再送審、再核准），一樣在後面加「（第 N 次）」，N 從 2 起。同一次交接補發的第 2、3 次通知 subject 不變，只在 body 寫「第 2 次通知」。N 只用來分辨是哪一次交接，不是退回次數的上限；Eddie 要求的修改再送時 N 照樣加 1，但不算退回。為什麼：防重複啟動與補發時找對話都看 subject；兩輪的 subject 相同時，第二輪會被當成已處理而沒有人做，補發也會送進上一輪的對話。

**防重複啟動**（Eddie 2026-12-17）：對方可能剛好在補發通知時才啟動，第 1 次和第 2 次通知會各叫起一次。所以：

- 交出的一方每補發一次通知（第 2、3 次），送出後 MUST 馬上再查一次之前每一則通知有沒有回覆：`orca orchestration check --all --json`，比對回覆的 `payload.requestId` 與自己送過的每一個 message ID。任何一則有回覆就算交出，停止補發、不再等。
- 被叫醒的一方回「收到」之前 MUST 先確認這一棒還沒有人在做：看自己有沒有已經回過完全相同 subject（含「第 N 次」）的「收到」，以及單上在這則交接留言之後有沒有自己這一棒的留言。已經有了就只回「收到，處理中」或「收到，已處理」，不重做。一張單同一棒只做一次。

為什麼：在 Linear 留言或改狀態叫不醒對方。兩個機器人都以 Eddie 的身分操作 Linear，Orca 規定 owner 自己的留言與變更不觸發任何機器人，Linear 的觸發事件也沒有「新留言」（`orca automations trigger-options --bot 審計員`，2026-12-17 查）。`--type status` 的訊息與 item 留言同樣不叫醒對方，只有 `--type handoff`／`question` 會。只靠留言時，循環停在沒有人轉交的那一棒。

- 被叫醒的一方回了「收到」之後，先讀單的內容與全部留言再動作；訊息只是通知，內容以單為準。做完自己這一棒，同樣照四步交回。
- **收到之後沒有結果**：對方回了「收到」，不代表它做完。交出的一方在這個對話裡繼續等，約每 10 分鐘讀一次單（可用 `orca orchestration check --wait --timeout-ms 600000` 當間隔），看到對方這一棒的留言（表中的單上留言，或「交接暫停」）就結束等待；對方的結果會開在新對話，由新對話接手，這裡不處理。「收到」之後 2 小時仍沒有，就以「交接逾時」交給統籌並停止等待（見「交接卡住先找統籌」），不重送、不代做。下列交接收到「收到」就結束，不等，也不發逾時通知：「請確認 Minor」「請確認 bug」的結果寫在別張單或 PR 上；「可以開工」（含小修正單的）與「改走主線」對方不用再交回；「規格已定案，請繼續寫實作計畫」之後要寫完整組 Plan，常常超過 2 小時，寫好時會用新的交接送審；PR 審查送發版審查與試車員的「已合併」，發版卡可能等 Eddie 好幾天，試車員只回報 Eddie；發版審查送安全性檢查的「已上線，請檢查」，安全性檢查只回報 Eddie、不在單上留言（後三種 2026-12-20 補上）；與統籌之間的「交接無回應／失敗／逾時」「說法不一致」「已處理」「順序」。（2 小時比照 PR 審查，Eddie 2026-12-17 同意補上；約 10 分鐘讀一次是 AI 的決定，Eddie 可改。）
- **群組對話只能交給同群組的成員**（2026-12-18 實測，Orca 1.4.312）：機器人在群組對話裡，只能交接給同一群組的成員，群組外的機器人也傳不進來（`Group peer requests must address a current member of this group`、`Group bot sessions accept peer requests only from current members of their own group`）；`--chat new` 在群組裡也被拒，連交給自己都不行（`A group's bots answer in the group's own chats`），所以沒有轉交的繞法。因此在群組對話裡，交接給同群組成員（含第 2、3 次通知）一律不加 `--chat`，訊息會進對方在這個群組的對話，取代上面步驟 2 的 `--chat new`；subject、等待與「收到」的檢查照舊（2026-12-18 證據：E-613 由 PR 審查在開發組交給發版審查、統籌交給實作者，都不加 `--chat` 而成功）。要交的對象不在群組時不算交接失敗，不走「交不出去」：機器人在群組裡告訴 Eddie「<對方> 不在這個群組，請把它加進群組」並等他，加好後重送同一則交接，不請 Eddie 手動轉交（Eddie 2026-12-18）。**全部角色共用一個群組**（Eddie 2026-12-20，取代開發組、試車組、修復組三個群組），成員 17 個，名稱照 `orca bot list`：主線 Spec drafting、Spec auditor、UIUX designer、Dispatcher、Implementer、PR review、Release review；試車 Test driver、Test auditor、Test implementer、Test PR review；修復 Bug investigation、Fix auditor、Fix implementer、Fix PR review、Security check；共用 Docs upkeep（缺角色時交給它）。Workspace cleanup、Ops、Database gatekeeper 沒有群組裡的交接，不用加。只合併群組對話：試車組、修復組的分工、各自的審計員、實作者與 PR 審查，以及單上的 `修的組：` 都不變。缺誰就照前面「要交的對象不在群組時」的做法，請 Eddie 把它加進群組；之後新增會在群組裡交接的角色，也要加進這個群組並更新這份名單。為什麼：主線、試車、修復會互相交接（Minor 交錯誤調查、bug 交試車員、放不下小修正的由統籌派、發版後交安全性檢查），照原本「各群組要包含它會交接的角色」列出來，試車組與修復組是同樣的 14 個，開發組只多實作者、PR 審查、UIUX 設計師；三份名單要分別維護，漏加一個交接就停下來等 Eddie。在機器人自己的對話（主要聊天或交接開的新對話）裡不受這個限制（證據：E-601 由 PR 審查在自己的新對話交給群組外的發版審查、試車員，E-619 由修復 PR 審查交給發版審查並開新對話，都成功）。
- **等待中一定要有叫醒**（Eddie 2026-12-18，依 `orca bot item set --help`：waiting 要寫明什麼會叫醒自己，並用 `automations create --item <n>` 綁到 item）：機器人把自己的 item 設成「等待中」時，同一輪 MUST 建好叫醒：等 PR 用 `orca automations watch-pr <owner/repo#n> --bot "<自己的名稱>" --for 2h` 再 `orca bot item link <n> automation:<id>`；其他一律用一次性提醒 `orca automations create --name "E-<編號> 等待提醒" --bot "<自己的名稱>" --once --by <現在加 2 小時> --item <n> --prompt "<等什麼、怎麼查>"`；等 PR 時也加這個提醒當保底，以防 `watch-pr` 的期限叫不醒（到期會不會叫醒還沒實際跑過，保底提醒不能省；見 `orca-test-records.md`）。時間用指令算，不猜時區：macOS `date -v+2H '+%Y-%m-%dT%H:%M:%S%z' | sed -E 's/([0-9]{2})$/:\1/'`，Linux `date -d '+2 hours' --iso-8601=seconds`（Windows 用 Git Bash，指令同 Linux）。叫醒觸發時先用 `orca bot item show <n>` 讀 item：已經不是「等待中」就什麼都不做（Eddie 已被通知過，或等待已結束；`watch-pr` 與保底提醒會在差不多時間各叫醒一次，新對話不記得前一次）。仍在等待中才查對方有沒有進展，沒有時看在等誰：等的是另一個機器人，就以「交接逾時」交給統籌，它回「收到」後 item 維持等待中、備註改寫「已交統籌」，叫醒自己的是統籌之後的「已處理」交接，不再設提醒；等的是 Eddie 本人，或統籌沒接（見「交接卡住先找統籌」），才用一句話告訴 Eddie 從何時等到現在、把 item 改成「需要你處理」，在他回覆前不再設提醒。每次等待只通知一次，不重複。這和上面「收到之後沒有結果」一致（同樣 2 小時、交給統籌後停止等待）；交接後等結果時兩條指的是同一次通知，不要發兩次。Linear 事件不能當叫醒：機器人在 Linear 都以 Eddie 身分動作，Orca 不會因他自己的變更觸發。只寫 `--once` 不給 `--by` 時，沒有事件要 7 天後才叫醒；機器人設定的「多久後標記為停滯」只標記、不叫醒。起因：nginxWebUI item 243（統籌等實作者回報 E-554 完成提交）設成等待中卻沒有任何叫醒。
- 交不出去（指令失敗、沒有 message ID、`orca bot list` 找不到對方）：重試一次；仍失敗就以「交接失敗」交給統籌並停下。MUST NOT 改成只留言就當作交出。
- **交接卡住先找統籌**（Eddie 2026-12-20：統籌是機器人裡的總負責）：
  - **交什麼**：一則 handoff 給 `Dispatcher`，subject 是 `E-<編號> 交接無回應：<對方>`、`E-<編號> 交接失敗：<對方>`、`E-<編號> 交接逾時：<對方>`，或兩個機器人（或單上與訊息）對同一件事說法不同時的 `E-<編號> 說法不一致：<對方>`；body 寫單的連結、原本的 subject、送過的 message ID 或錯誤原文，說法不一致就把兩邊的原話都貼上。統籌回「收到」就結束，等它的「已處理」交接。
  - **這一則只送一次**，等 5 分鐘。下列情況改在自己的 Orca 對話直接通知 Eddie，用同一個 subject 加一句現況，並停下：統籌沒有回「收到」、送不出去、不在 `orca bot list`；卡住的對方就是統籌；自己就是統籌。在群組裡而統籌不是成員時，照上面「群組對話只能交給同群組的成員」。
  - **不經統籌、照舊直接找 Eddie**：等 Eddie 選卡或回覆；已退回 5 次的「交接暫停」；只有他能決定的需求與取捨；資安、機密外洩或資料遺失；缺角色（找文件維護）。
  - **統籌怎麼處理**：讀單與全部留言、`orca bot chats --bot <對方>`、`orca worktree ps`，判斷對方在做、沒在做，還是在等別人。沒在做：用原本的 subject 重新通知一次，body 寫「統籌代 <交出的一方> 再通知」。在做：設一次 2 小時提醒，到時再查一次。說法不一致：以單上的留言、git 與 PR 的實際狀態為準，把查到的事實回給兩邊；屬於規格與計畫的判斷交規格審計（或該組審計員），屬於程式的交 PR 審查，統籌不自己裁決。解決了，或已經告訴 Eddie，都用 `E-<編號> 已處理：<結果>` 交回原本找它的機器人。
  - **還是解決不了**（重新通知後仍沒有「收到」、提醒到時仍沒有結果，或要 Eddie 決定）：統籌用**一則**訊息告訴 Eddie：哪張單、卡在誰、查到什麼、做過什麼、要他決定什麼，建議選項放第一個。同一件事不重複通知。
  - 統籌 MUST NOT 代做對方那一棒、代替審計員核准、代替 PR 審查判定通過，也不代 Eddie 選合併或發版、不轉述「允許發版」。
  為什麼：原本每個機器人卡住都各自找 Eddie，同一張單他會收到好幾則，還要自己查是誰卡住；多數只要再通知一次就好。
- **Eddie 介入**（Eddie 2026-12-17）：Eddie 通常不在 Linear 留言，而是在 Orca 直接中斷正在跑的機器人，告訴它要改什麼。被中斷的機器人照他在 Orca 說的做，做完照上面四步交接；中斷不是交接失敗，Eddie 要求的修改（在 Orca 說的，或少數時候在 Linear 留言的）都不算進最多 5 次的退回次數。他在 Linear 留言叫不醒機器人；要它動，Eddie 在 Orca 對它說。
