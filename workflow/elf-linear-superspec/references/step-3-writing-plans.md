# 步驟 3：writing-plans → Plan（含核准憑證、核准撤回、增加 Plan）

（文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

1. 以 Spec 最新內容為輸入（取代 superpowers 預設的設計文件路徑）；不到 8 個 Task、沒有 Spec 時，以 Eddie 確認過的想法為輸入，驗收條件寫在 Plan 裡，每張 Plan 各自驗收（`SKILL.md`「先分流」）。探索程式結構。這一步還沒有本 Plan 的 worktree（步驟 2 在核准之後），在主目錄唯讀探索即可，不開分支、不寫 repo 內的檔（步驟 1 的 Spec 暫存檔與第 9 項的暫存 JSON 都放 repo 外）；elf-team-rule 規則 31 的 worktree 要求從步驟 2 起適用。
2. 照 writing-plans 寫，填進 Plan 描述，保留模板結構：
   - 每張 Plan、hotfix 單與版號單只屬於一類（前端、後端、DB）、只指定一位實作者，規則見 `references/orca-roles.md`「主線」。送審前自查類別、`實作角色：`（巡檢 R15）與 Task 一致，逐張標明驗收歸屬與相依。Task 超過 5 個必拆，拆成另一張 Plan，實作角色可以相同（elf-team-rule 規則 16）；沒有 Spec 時拆出的每張各自驗收，不補開 Spec，相依寫在每張 Plan 並用 blocked by 標出。切 Plan 時盡可能減少相依性；有相依的，在 Plan 寫明順序上的上一家與下一家。
   - 標頭：目標、Spec（父 issue 編號）、實作角色（上一行）、架構、技術棧。填好 `實作角色：` 後，照這個角色把 Plan 標題改成 `[Plan][前端] 主題`／`[Plan][後端] 主題`／`[Plan][DB] 主題`（`Frontend implementer` 寫 `[前端]`、`Backend implementer` 寫 `[後端]`、`Database gatekeeper` 寫 `[DB]`），標籤只寫在標題，不寫進描述
   - 有畫面時，Plan 開頭寫 Eddie 同意的原話（照抄）與設計稿版本；沒有就不送審（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」，不到 8 個 Task、hotfix 單也一樣）
   - 全域限制（上游的 Global Constraints）：規格中全專案適用的要求，一條一行，數值照抄規格
   - 檢查重點（上游的 Review Focus）：規格沒寫、但最可能讓使用者出問題的輸入或情況，最多五種；每一條都在負責那段程式的 Task 加一個測試；沒有就寫「已檢查，沒有」
   - 檔案結構：新增／修改／測試，精確路徑，共改的寫 `與其他單共改：`
   - 每個 Task：檔案、介面（需要／產出：類別、方法、資料表，寫精確簽名）、5 個 checkbox 步驟（寫失敗測試 → 確認失敗 → 實作 → 確認通過 → commit）；每個 Task 都要能獨立測試與 commit
   - **計畫只記決策，不寫整段程式**：測試步驟寫測試名稱與斷言，斷言用規格的精確值；實作步驟寫檔案、精確簽名與規格的值，只有簽名和測試決定不了的演算法才附程式；驗證步驟寫指令與通過時的輸出。每一步是一個動作、一個可檢查的結果；設定、鷹架、文件併進需要它的 Task。
   - **步驟編號全單唯一**：`- [ ] 步驟 <Task>.<步驟>：…`，例如 `- [ ] 步驟 2.3：在 src/rate.ts 實作 syncRates(date: Date): Promise<number>`。模板裡的「步驟 1」「步驟 2」要改掉，否則多個 Task 會出現相同文字，勾 checkbox 時無法精準定位。
   - **有方框的清單（Task 步驟、完成檢查）裡的單號與 PR 引用寫成 inline code**，例如 `` `E-627` ``、`` `PR #322` ``、`` `#322` ``、`` `owner/repo#322` ``，要連結就寫在清單外的段落（單號：Eddie 2026-12-25 item 1272 選「兩件都改」；PR 引用：Eddie 2026-12-25 item 1425 選「只改寫法」；先改 Linear《流程步驟 3》「Task 的規則」）。為什麼：實作者勾選時，Linear 會重新解析被改寫的清單，把散文裡的純文字 `E-<n>` 轉成 issue 提及，inline code 裡的不轉（E-556、E-763 各發生一次，核准憑證因此驗失敗）；純文字 PR 引用會被轉成連結，之後再存檔時連結標籤裡的編號又被換成 PR 標題，核准憑證因此驗失敗（E-618 兩次）。只要求新寫或正在改的計畫；已核准的計畫不為了改寫法而改描述，改了就要照第 8 項重審。
   - Task 標題維持 `## Task N：名稱`（上游的 task brief 靠這個格式切出每個 Task，已實測）
   - 新增或修改 skill 的單（只限規則庫以外 repo 的 skill；修改 `elf-team-rules` 或 `elf-team-tools` 不開 Linear 單，照 `SKILL.md`「先分流」）：每個要改的 skill 照上游 writing-skills 加 RED、GREEN 兩個步驟。改之前派全新 subagent 跑壓力情境（紀律類 skill 每個情境至少組合三種壓力），記下沒有新內容時的行為；改完用同一組情境再跑，確認照做。計畫寫情境名稱、壓力與預期行為，不抄整段提示詞。
   - 完成檢查
3. 不寫沒有決定任何事的句子（例如「加上驗證」「處理邊界情況」），也不把簽名與測試已經決定的程式整段抄進來。
4. 全域限制一律包含 Plan 範本的四條：**資料庫腳本必須冪等、可重複執行，不存在就建立、存在就更新，不可 DROP 既有資料表或資料**；PowerShell 腳本（.ps1）存成 UTF-8 with BOM；不在計畫範圍內的檔案不修改，不刪測試、不放寬斷言、不降低 coverage 門檻，行涵蓋率及格線 55%，還沒到的舊專案不能比修改前低（Linear《流程步驟 3》「全域限制一律包含」；`references/test-evidence.md`）；發版由誰執行（規則 39）。本單沒有資料庫變更或 .ps1 時，照範本寫「本單無…」，不刪掉該條。
5. 照 writing-plans 做 5 項自審：規格涵蓋、逐步檢查、型別一致、檢查重點、比例（計畫比規格長好幾倍，就是在抄程式）。接著做 `references/pre-submit-check.md` 的送審前自查，每次重送前再做一次；`送審：計畫`／`重送：計畫` 的留言附一行 `送審前自查：…`。送審前另外搜尋 Task 步驟與完成檢查的清單（含方框底下縮排的子清單與編號清單），確認散文裡沒有純文字單號或 PR 引用（例 `` sed -E 's/`[^`]*`//g' <描述檔> | grep -nE '^[[:space:]]*([-*+]|[0-9]+[.)])[[:space:]].*(E-[0-9]+|#[0-9]+)' `` 先拿掉 inline code 再列出清單行，有輸出的每一行都要改成 inline code；沒有輸出時 exit 1）。
   - **字數上限**：Plan 描述最多 10,000 字，超過就精簡或拆單（2026-12-25 當天開的照 15,000 字）；細節照 `references/step-1-brainstorming.md` 第 6 項「字數上限」。
   - **試車環境或網路限制先連一次**（Linear《流程步驟 3》「完成」第 2 點）：計畫指定試車環境或網路限制時，送審前由 `Test driver` 在指定主機用空服務實際連一次，附上指令與結果；連不通就先改計畫，不送審。由 `Spec drafting` 通知 `Test driver`，結果附在送審留言。「空服務」是只回一個固定頁面的臨時服務，不含專案程式，連完就關掉。為什麼：網路限制常要到程式寫完、試車時才發現跑不起來。
6. 依 Task 數量與複雜度設定 Plan 的 **estimate**；與 Spec 初估差距大時同步更新 Spec 的 estimate。統籌派工後照這個點數追進度（3 點約 3 小時，`references/orca-dispatch-model.md`「照點數追進度」）。
7. 自審並確認 `實作角色：` 一行後 Plan 改為 **待辦**（只建空白子單不算送審），照步驟 1 第 6 項的交接方式（設計階段照 `references/orca-handoff.md`「設計階段專用交接」）送規格審計（Orca 機器人）審，附上建議的執行方式與一句理由：**Subagent-driven**（4-2：每個 Task 有全新實作者與審查者，最徹底）或 **Native**（4-1：在本 session 自己做，沒有逐 Task 審查，做完由 PR 審查在草稿 PR 上審，最省）。執行方式由規格審計核准時選定並在 Plan 留言「執行方式：Subagent-driven」或「執行方式：Native」，Eddie 可推翻，不請 Eddie 選；步驟 4 照這則留言執行。
8. 規格審計在 Plan 留言「計畫已核准（YYYY-MM-DD，審計員：<模型>）」後才進步驟 2、4。對話裡的口頭同意不算，自己派的 subagent 審查只算自審。核准後若再改 Plan 描述（勾步驟與完成檢查不算），先留言「計畫已修改 v2（原因）」，用建立器 `revoke` 刪掉核准憑證，再重新送審；規格審計留言「計畫已核准 v2（YYYY-MM-DD，審計員：<模型>）」後，由規格審計照第 9 項重新 `create`，實作者 `verify` 通過才繼續；之後再改依序用 v3、v4。規格審計退回時不自己改：依留言修改、重做 5 項自審後再送。哪些退件、哪些列在核准留言的 `帶進實作：` 下照 `references/orca-handoff-spec.md`「審 Plan 分兩級」；照 `帶進實作：` 改不算改 Plan 描述，不必走「計畫已修改」。核准到手、規格審計已照第 9 項建好憑證並發核准卡、統籌通過並留「已派工」後，照步驟 2 建 worktree、分支與狀態檔（誰先 `verify`、誰建照步驟 2 第 ② 項），然後進步驟 4。統籌取消核准時，由統籌留「核准撤回（統籌：<原因>）」並 `revoke`，規格草擬修改後照本項重新送審，通過後規格審計重新 `create`、重發核准卡（`references/orca-handoff-spec.md`「統籌取消核准」）。
9. **核准憑證**（給階段 Guard）：規格審計留言「計畫已核准」後，由留下這則留言的規格審計，在核准後自己依這則 Linear 留言用核准憑證建立器 `create` 憑證，不請 Eddie 手建，也不等使用者在對話裡另外同意。暫存 JSON 的 `spec`：有 Spec 的 Plan 填 Spec 編號（E-<編號>）；沒有 Spec 的 Plan（不到 8 個 Task）不放 `spec` 這個鍵，建立器在憑證寫 `spec: none`。不要自己填一個 Spec 編號，也不要寫 `"none"` 或空字串（建立器會拒絕）；之後每一次 `verify` 的輸入照 `create` 時一樣有或沒有這個鍵。
   - **實作者 MUST NOT `create` 或恢復憑證**，在這些情況下一樣：Guard 擋下寫檔、核准目錄只有舊格式核准檔、憑證遺失、雜湊不符、`verify` 回 `recreate`。實作者只用 `verify` 檢查；結果不是通過就停下，在 Plan 留言請規格審計處理，不開工、不繼續寫檔。即使使用者催促、Linear 上核准留言明明存在，也不例外。
   - **規格審計與實作者不在同一個執行環境時**（不同電腦、Orca 的遠端 VM 或 SSH 主機）：憑證 MUST 由規格審計在**實作者的執行環境**裡 `create`，也就是實作者的 worktree 所在、Guard 實際執行的那台機器。在規格審計自己機器上建的憑證，實作者那邊的 Guard 讀不到，不算建好。建立者仍是規格審計：實作者 MUST NOT 因為憑證在別台機器就自己 `create`，也 MUST NOT 把憑證檔從別台機器複製過來。規格審計進不了實作者的環境時，雙方都停下，在 Plan 留言告訴 Eddie。為什麼：核准憑證是本機快取，要放在 Guard 讀得到的地方才有用；由被擋的人自己產生或搬運憑證，建立者與檢查者就沒有分開。
   - 有效的核准留言：在對應的 Plan 上；作者在核准者名單內（Linear user ID `f7c5792e-6252-49dd-8210-b15b30c5229d`，或 Multica Gatekeeper agent id `2c8a076b-e4c0-4fc7-81b9-3ea21cd3ac82`，見 guard.md「有效的核准留言」）；文字開頭是「計畫已核准（YYYY-MM-DD，審計員：<模型>）」或「計畫已核准 vN（…）」；依 `createdAt` 由舊到新看，「計畫已修改 vN」之後要有版號 ≥ N 的核准、「核准撤回」之後要有新的核准。
   - 做法（規格審計）：取 Plan 描述與全部留言。**新版 Linear MCP 憑證輸入的 `create` 與 `verify` 已實測，留言有回覆與沒有回覆都包括在內**（2026-12-23、24、25，`references/open-items.md`「Linear MCP 憑證輸入」）：回傳值 MUST 先照那一項的轉換步驟轉換，不能直接用。其他富文字與舊版憑證都還沒驗證；遇到這些情況，又沒有其他已驗證來源時，不用新版回傳建立或驗證憑證，停下回報。以下只適用已驗證的來源（MUST NOT 用 `orca linear issue` 的描述：兩個來源對 issue 提及的寫法不同，雜湊會和實作者用 Linear MCP 算的不同，`verify` 就不通過；`create` 與之後每一次 `verify` 都用同一個來源。兩種原文的實際形狀還沒逐字比對，見 `references/open-items.md`；已經用錯來源時的重建見步驟 4「來源不同時的重建」），寫成 repo 外的暫存 JSON（例 `%TEMP%/E-<Plan 編號>-approval.json`，格式見 `guard.md`「建立器用法」），執行 `node "$HOME/.claude/hooks/skillshare/elf-guard/elf-approval.cjs" create --plan E-<Plan 編號> --input <暫存 JSON>`；把 stdout 的稽核摘要留言到 Plan，再刪掉暫存 JSON。
   - 建立器拒絕（exit 1）或 Linear 讀不到時：規格審計不建立，回報 Eddie；實作者不開工。
   - 只透過建立器碰核准憑證：不用 Write／Edit／Bash／PowerShell 直接讀寫或刪除核准目錄，指令裡也不寫核准目錄的路徑（Guard 會擋）。要確認憑證內容時用 Read。
   - user ID 比對只能排除其他帳號，不是防止 AI 自我核准的安全邊界，限制說明見 `guard.md`「有效的核准留言」。
   - 為什麼：建立者是規格審計、檢查者是實作者，實作者就不能自己產生讓自己的 Guard 放行的憑證；Guard 擋下或 `verify` 不通過時，多半是核准失效或憑證缺漏，由核准的人判斷，不由被擋的人補。

   **核准撤回**：Eddie 或統籌在 Plan 留言「核准撤回」後，AI 在下一個驗證時點（見步驟 4）發現，立刻用建立器 `revoke --plan E-<Plan 編號> --reason <原因>` 刪掉憑證、停止實作、在 Plan 留言；撤回不需要再問使用者同意。要立即停止時由 Eddie 在對話通知該 session。為什麼：Guard 讀不到 Linear，撤回只能靠 AI 在驗證時點發現。

**同一個 Spec 底下增加 Plan**（elf-team-rule 規則 17）：寫計畫時發現工作量要拆時：

- 套模板 `Plan 實作計畫` 建子 issue：parent 為該 Spec、label `Plan`、狀態 待規劃、負責人與專案同 Spec，標題 `[Plan][前端] 主題`、`[Plan][後端] 主題` 或 `[Plan][DB] 主題`（標籤在寫 Plan、填 `實作角色：` 時設定，照 Plan 的 `實作角色：`：`Frontend implementer` 寫 `[前端]`、`Backend implementer` 寫 `[後端]`、`Database gatekeeper` 寫 `[DB]`；只寫在標題，不寫進描述）。
- 設新 Plan 的 estimate，把 Spec 的 estimate 改成各 Plan 加總；Plan 之間有先後就用 blocked by。不寫「## 並行」。
- Spec 的驗收條件逐條在結尾標明由哪張 Plan 勾，例 `（E-387）`。
- 新 Plan 只寫計畫；碰到 Spec 沒涵蓋的設計，回步驟 1 和使用者談，不在 Plan 裡自己決定。
- 同一個 Spec 底下的 Plan 全部寫完（範圍、Task、檔案、驗證、相依）才一起送審，並在 Spec 寫一行 `疊加順序：E-<第一張> → E-<第二張> → …`，只列有相依的 Plan。為什麼：規格審計要看到整件事的切法才審得出相依與遺漏。
- 統籌通過核准卡後一開始就把全部 Plan 派出去；有相依的下一家等上一家開草稿 PR 的通知才開始（`references/orca-handoff-pr.md`）。每張都在自己的憑證 `verify` 通過、輪到它開工前才做步驟 2（worktree、基線、狀態檔）。
- 派工後計劃與實際不符或要超過 5 個 Task（少見狀況）：實作者停在安全點，直接交規格草擬並在單上留一行 `計劃與實際不符：…`，只停這一張；規格草擬照第 8 項留「計畫已修改 vN」、`revoke`、送規格審計再審，新拆出的 Plan 獨立寫計畫與送審；通過後規格審計重建憑證，交回實作者繼續（`references/orca-handoff-spec.md`「計劃與實際不符」）。中途取消或退出一張 Plan 先問 Eddie。
