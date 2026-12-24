# 步驟 6：verification-before-completion（保險②：查正確性）

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

所有 Task 完成後 Plan **維持進行中**（不手動改成驗證中；步驟 5-1 由試車員開草稿 PR 時自動化才會改，沒改時由試車員依規則 10 手動補正。Plan 群組每一張都一樣，各自試車、各自開 PR，不再有「不是最後一張的不開 PR、手動改驗證中、留言『等 E-<最後一張> 開 PR』」的例外；規則 17「疊加分支」(3)，Eddie 2026-12-23），由實作者自己做下列驗證並貼證據，**在步驟 5-1 交試車員試車之前完成**；合併前不經過規格審計，不等其他機器人，也不可跳過。有前端畫面變更時，實作者只交自動測試的結果，MUST NOT 錄影、不留「畫面實測」留言：實際操作、錄影與截圖都由試車員試車時做（在哪裡做見下面「試車在哪裡做」），上傳成單上的附件，寫在「試車報告」裡（Eddie 2026-12-24：「好，實作者只交自動測試結果」；Linear《流程步驟 6》；原本實作者先留「畫面實測」、試車員再另外試車，同一個畫面錄兩次）。測試證據、截圖這類留言都不提及（@）Eddie，做完不用通知 Eddie、不用等他回覆。

**試車在哪裡做**（Linear《流程步驟 6》「誰做」；下面引用的都是 Eddie 2026-12-24 核准的原文，分四次：前兩句「可以，照這段文字寫進規範，E-729 也改用」；接著兩句（「試車結束前…」「Sandbox 做不到的項目，由 Spec drafting…」）「兩句都加」；接著兩句（「機密與 .env…」「Test driver 中斷…」）同日第二次問，也是「兩句都加」；最後三句（「受測提交…」「用有畫面的 Chromium…」「操作前…」）同日第三次問（卡 882），「三句都加」）：

> 試車預設在 Vercel Sandbox 做：服務與瀏覽器在同一台，不公開任何埠，由 Test driver 用裡面的 Chromium 操作、錄影並逐步截圖，算正式試車；跑完不論成敗立即刪除並查清單。Sandbox 做不到的項目，照計畫指定的主機做。試車結束前，Test driver 先把錄影與截圖存到本機並確認打得開，再刪除 Sandbox、查清單，然後從本機上傳；存不出來也照樣刪除，試車報告寫明缺什麼和原因。Sandbox 做不到的項目，由 Spec drafting 先寫進計畫；試車時才發現的，記「未測」和原因，不自行換主機。機密與 .env 不放進 Sandbox；需要它們的項目，照計畫指定的主機做。Test driver 中斷或刪不掉時，由統籌交 Ops 查清單並刪除。受測提交從公開 repo 直接取得並核對完整 SHA；私有 repo 需要金鑰，照計畫指定的主機做。Vercel 專案用 vercel-sandbox-default-project。用有畫面的 Chromium 操作；登入時不錄影、不傳畫面。操作前，Test driver 先在 Eddie 的 Mac 直接打開即時畫面（Orca 分頁或預設瀏覽器），確認看得到才開始；打不開就照樣錄影試車，並在報告寫明。

Sandbox 試車使用裡面的 Chromium，錄影與截圖照樣上傳。「查清單」查的是 Vercel 的 Sandbox 清單：確認這次建立的 Sandbox 已經不在。「立即」是指存好錄影與截圖之後，不等上傳。下面「瀏覽器」與「錄影與截圖」兩項的 Orca 指令，只用在照計畫指定的主機做的項目；「上傳」以下各項兩種都適用。在 Sandbox 裡可以用 Playwright 這類工具操作 Chromium，但要照計畫的試車步驟做、錄影並逐步截圖；專案的自動測試（單元、E2E）只能當補充證據，不能取代試車（Linear《開發流程規範》「Playwright 不能取代試車」講的是實作者的自動測試）。照計畫指定的主機做的項目維持原規定：用 Orca 內建瀏覽器，Playwright 或 agent-browser 腳本不能取代它。兩種都一樣，App 在試車的地方（Sandbox 或計畫指定的主機）跑不起來的畫面，試車報告寫「未測」與原因，不寫通過。即時畫面送到 Eddie 的 Mac 也不靠公開 Sandbox 的埠，「不公開任何埠」照舊。「登入時不錄影、不傳畫面」管錄影與即時畫面：登入那一段兩者都停，登入完成後才錄、才送；上面「錄影並逐步截圖」與「打不開就照樣錄影試車」的錄影都不含登入那一段。要登入的畫面，「操作前」確認即時畫面看得到，是在登入完成之後、第一個受測步驟之前。在 Sandbox 裡怎麼操作 Chromium、怎麼把錄影與截圖存到本機、怎麼送即時畫面，實際的指令由 Test driver 寫在它自己的 skill，不寫進規範。還沒確認的只剩一項（`references/open-items.md` 第 17 項）：Orca 內建瀏覽器能不能直接連到沒有公開埠的 Sandbox。

**試車的錄影與上傳**（試車員做；Eddie 2026-12-20 定的做法，2026-12-24 起只由試車員做；PR 審查的合併卡只附「試車報告」留言的連結，Eddie 在合併前點開看）：

- 瀏覽器（照計畫指定的主機做的項目）：照 Orca 官方說明（`orca skills get orca-cli --reference browser`，第一步前讀）用 Orca 內建瀏覽器，它蓋過 skill 指定的其他瀏覽器工具（含 `agent-browser`）。開可見分頁 `orca tab create --url <本機網址> --worktree path:<工作樹> --focus --json`，不用 `--headless`；之後每個指令都帶輸出裡的 `--page <browserPageId>`，沒帶會打到當下的分頁，使用者點別的分頁後就變成他選的那個。用 `orca snapshot` 取 ref，`orca click`、`orca type`（真按鍵；按鍵不重要的欄位才用 `fill`）、`orca select`、`orca keypress` 操作，密碼只用 `--value-stdin`。
- 錄影與截圖（照計畫指定的主機做的項目）：第一步前 `orca exec --page <id> --command "record start <repo 外的資料夾>/e-<n>.webm"`，最後一步後 `orca exec --page <id> --command "record stop"`（Orca 說明經 `exec` 轉給 agent-browser 的 `record`；2026-12-20 實測可錄）。每一步之後 `orca screenshot --page <id>`，頁面比視窗長用 `orca full-screenshot`。錄影沒開成就在試車報告寫明，截圖照傳。
- 上傳：`node ~/.local/share/elf-team-tools/workflow/elf-linear-superspec/scripts/linear-upload.cjs E-<n> <影片> <截圖>... --comment 試車報告 --body-file <留言內文.md>`。這支工具的正本在 elf-team-tools，`~/.local/share/elf-team-tools` 是每台電腦的安裝 clone（elf-team-tools README「安裝、更新與退回」）；這台電腦沒有那份 clone 時，暫用本 skill 的 `node <本 skill 資料夾>/scripts/linear-upload.cjs`（同步後的資料夾，例如 `~/.claude/skills/elf-linear-superspec/`），參數相同，它是凍結的退回用副本，留到 Windows 電腦切換並檢查完才刪（Eddie 2026-12-24）。腳本把每個檔案掛成本單附件，再留一則留言：第一行「試車報告」，接著內文，最後內嵌截圖、附上影片連結；結束時印一行 JSON，其中 `comment.url` 就是這則留言的連結。它只要 node 與一個 Linear API key，任何模型的機器人都能跑：`orca linear attach` 只能貼網址，機器人也沒有 Linear MCP 的上傳工具（Eddie 2026-12-20）。key 取自環境變數 `LINEAR_API_KEY`，或 `--set-key` 存的 `~/.config/elf-linear/api-key`（權限 600）；由該機器的使用者自己執行 `--set-key` 輸入，AI 不經手 key，不放在指令列或對話裡。`--check` 確認 key 可用。
- 留言內文：試車報告的內容（跑的提交、操作步驟、看到什麼）。附件的檔案網址帶簽章、約 5 分鐘失效，別人要看時給這則留言的連結，不給檔案網址。
- 錄不到或傳不上去（沒有 key、腳本結束碼不是 0）：試車報告照樣寫，寫明原因與檔案在本機的路徑，不可因此停工；PR 審查的合併卡會寫「影片未上傳」。

1. 執行完整驗證指令（`dotnet test`、前端 build、lint），讀取並核對實際輸出。
2. 資料庫腳本在測試環境重跑一次，確認冪等；要在正式環境跑，由 Eddie 執行或明確授權（AI 不得自行在正式環境執行變更，見「維運單（不 commit 到 repo 的工作）」一節）。
3. 在 Plan 留言測試報告（`references/test-evidence.md` 的表：修改前、修改後、涵蓋率、指令與 exit code）。沒有證據不宣告完成；修錯誤時「這個問題的測試」那一列必填，由失敗變通過。報告加一行 `領域 skill：…`（`references/domain-skills.md`）。
   證據分兩段，完成時間點不同：
   - **合進 `dev` 前必須完成**：測試、build、lint、資料庫腳本冪等這類「程式本身對不對」的證據。為什麼：延到合併後才補，等於讓沒驗證過的程式先進整合分支，保險②失效。
   - **發版完成前補齊**：與 `release` 有關的證據（快轉後的 check runs、`skillshare sync`、實機驗證）。
   - Plan 群組（規則 17）的每一張：「合進 `dev` 前」那段在交試車員之前完成，所以實際疊加時也一定在下一張開分支前完成；「發版完成前」那段在整組發版後由發版審查逐張補齊（規則 17「依序合併與整組發版」(5)）。為什麼：後一張從前一張交付的 SHA 開，前一張沒驗證就當基線，錯誤會一路疊上去。

   **影響範圍**：每一張單（含單一開發工作單與 Plan 群組的每一張）另外留言一則「影響範圍」（Eddie 2026-12-19；第一次交給 PR 審查之前）：步驟 4 查過的每個符號、用的指令、查到的呼叫者與處理方式；沒有這類修改就寫「沒有改簽名、搬移、重構或刪除」。留在修改所屬的那張單上，不寫進 PR 描述（PR 描述只寫 Plan 編號）。之後重送時，答案有變才再留一則。這則不算測試證據。為什麼：只寫「要查」沒有人看得出漏查，留下紀錄 PR 審查才能對照。
4. 回 Spec 逐條核對「驗收條件」，有證據才勾；不過就回 S2。核對範圍不只驗收條件：照 `references/spec-verification.md` 第二節對照「範圍（要做）」與「已決定的做法」查完整性／正確性／一致性，任一項不通過就不勾、不說可以開 PR，不自己改 Spec、不用裁決結掉。Spec 底下有多張 Plan 時，只勾結尾標本 Plan 的條件；別張 Plan 的條件即使看起來已完成也不代勾，在那張 Plan 留言（規則 33）；沒有任何 Plan 認領的範圍停下、到 Spec 留言問使用者，實際疊加、含全組程式的最後一張交試車前要整份 Spec 再驗一次（同文件第三節；有平行的 Plan 時沒有任何一張含全組程式，不做這一關）；全組合入後另由試車員對候選 `dev` SHA 驗收整個 Spec（規則 17「依序合併與整組發版」(3)）。
5. 勾 Plan「完成檢查」裡已經完成的項目；PR、發版、清理那幾項在步驟 7 完成時再勾。
