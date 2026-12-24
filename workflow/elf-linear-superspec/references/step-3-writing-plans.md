# 步驟 3：writing-plans → Plan（含核准憑證、核准撤回、增加 Plan）

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

1. 以 Spec 最新內容為輸入（取代 superpowers 預設的設計文件路徑），並探索程式結構。這一步還沒有本 Plan 的 worktree（步驟 2 在核准之後），在主目錄唯讀探索即可，不開分支、不寫 repo 內的檔（步驟 1 的 Spec 暫存檔與第 9 項的暫存 JSON 都放 repo 外）；elf-team-rule 規則 31 的 worktree 要求從步驟 2 起適用。
2. 照 writing-plans 寫，填進 Plan 描述，保留模板結構：
   - 主線每張 Plan 轉「待辦」送審前，描述必須恰有一行 `實作角色：`（巡檢 R15），值只能是 `Frontend implementer` 或 `Backend implementer`（API 也填 `Backend implementer`，Eddie 2026-12-24；Linear《流程步驟 3》）。兩個都需要就拆成多張 Plan，逐張標明驗收歸屬與相依，避免錯派。
   - 標頭：目標、Spec（父 issue 編號）、實作角色（上一行）、架構、技術棧
   - 全域限制（上游的 Global Constraints）：規格中全專案適用的要求，一條一行，數值照抄規格
   - 檢查重點（上游的 Review Focus）：規格沒寫、但最可能讓使用者出問題的輸入或情況，最多五種；每一條都在負責那段程式的 Task 加一個測試；沒有就寫「已檢查，沒有」
   - 檔案結構：新增／修改／測試，精確路徑，共改的寫 `與其他單共改：`
   - 每個 Task：檔案、介面（需要／產出：類別、方法、資料表，寫精確簽名）、5 個 checkbox 步驟（寫失敗測試 → 確認失敗 → 實作 → 確認通過 → commit）；每個 Task 都要能獨立測試與 commit
   - **計畫只記決策，不寫整段程式**（上游 6.4.2 起的寫法）：測試步驟寫測試名稱與斷言，斷言用規格的精確值；實作步驟寫檔案、精確簽名與規格的值，只有簽名和測試決定不了的演算法才附程式；驗證步驟寫指令與通過時的輸出。每一步是一個動作、一個可檢查的結果；設定、鷹架、文件併進需要它的 Task。
   - **步驟編號全單唯一**：`- [ ] 步驟 <Task>.<步驟>：…`，例如 `- [ ] 步驟 2.3：在 src/rate.ts 實作 syncRates(date: Date): Promise<number>`。模板裡的「步驟 1」「步驟 2」要改掉，否則多個 Task 會出現相同文字，勾 checkbox 時無法精準定位。
   - Task 標題維持 `## Task N：名稱`（上游的 task brief 靠這個格式切出每個 Task，已實測）
   - 新增或修改 skill 的單（只限規則庫以外 repo 的 skill；修改 `elf-team-rules` 裡的規範與技能，含本 skill 與 elf-team-rule，以及修改 `elf-team-tools`，不開 Linear 單、不開 Spec／Plan、不送規格審計，照 `SKILL.md`「先分流」：文件維護跟 Eddie 談好，交統籌審核、由統籌合併並發版）：每個要改的 skill 照上游 writing-skills 加 RED、GREEN 兩個步驟。改之前派全新 subagent 跑壓力情境（紀律類 skill 每個情境至少組合三種壓力），記下沒有新內容時的行為；改完用同一組情境再跑，確認照做。計畫寫情境名稱、壓力與預期行為，不抄整段提示詞。
   - 完成檢查
3. 不寫沒有決定任何事的句子（例如「加上驗證」「處理邊界情況」），也不把簽名與測試已經決定的程式整段抄進來。
4. 全域限制一律包含 Plan 範本的四條：**資料庫腳本必須冪等、可重複執行，不存在就建立、存在就更新，不可 DROP 既有資料表或資料**；PowerShell 腳本（.ps1）存成 UTF-8 with BOM；不在計畫範圍內的檔案不修改，不刪測試、不放寬斷言、不降低 coverage 門檻，行涵蓋率及格線 55%，還沒到的舊專案不能比修改前低（Linear《流程步驟 3》「全域限制一律包含」；`references/test-evidence.md`）；發版由誰執行（規則 39）。本單沒有資料庫變更或 .ps1 時，照範本寫「本單無…」，不刪掉該條。
5. 照 writing-plans 做 5 項自審：規格涵蓋、逐步檢查、型別一致、檢查重點、比例（計畫比規格長好幾倍，就是在抄程式）。接著做 `references/pre-submit-check.md` 的送審前自查，每次重送前再做一次；`送審：計畫`／`重送：計畫` 的留言附一行 `送審前自查：…`。
   - **字數上限**：描述最多 15,000 字，超過就精簡或拆單；細節照 `references/step-1-brainstorming.md` 第 6 項「字數上限」（Eddie 2026-12-24）。
   - **試車環境或網路限制先連一次**（Eddie 2026-12-24，Linear《流程步驟 3》「完成」第 2 點）：計畫指定試車環境或網路限制時，送審前由 `Test driver` 在指定主機用空服務實際連一次，附上指令與結果；連不通就先改計畫，不送審。由 `Spec drafting` 通知 `Test driver`，結果附在送審留言。「空服務」是只回一個固定頁面的臨時服務，不含專案程式，連完就關掉。為什麼：E-729 的計畫（步驟 4.3）指定了網路限制，到程式寫完才發現在那個限制下試車跑不起來（[E-729 的試車報告](https://linear.app/elf-express/issue/E-729#comment-6d98063f-81e1-4a06-97ed-cb4bdaa6aca4)）。
6. 依 Task 數量與複雜度設定 Plan 的 **estimate**；與 Spec 初估差距大時同步更新 Spec 的 estimate。
7. 自審並確認 `實作角色：` 一行後 Plan 改為 **待辦**（只建空白子單不算送審），照步驟 1 第 6 項的交接方式（設計群照 `references/orca-handoff.md`「Task Design Team 專用交接」）送規格審計（Orca 機器人）審，附上建議的執行方式與一句理由：**Subagent-driven**（4-2：每個 Task 有全新實作者與審查者，最徹底）或 **Native**（4-1：在本 session 自己做，沒有逐 Task 審查，做完由 PR 審查在草稿 PR 上審，最省）。執行方式由規格審計核准時選定並在 Plan 留言「執行方式：Subagent-driven」或「執行方式：Native」，Eddie 可推翻，不請 Eddie 選；步驟 4 照這則留言執行。
8. 規格審計在 Plan 留言「計畫已核准（YYYY-MM-DD，審計員：<模型>）」後才進步驟 2、4。對話裡的口頭同意不算，自己派的 subagent 審查只算自審。核准後若再改 Plan 描述（勾步驟與完成檢查不算），先留言「計畫已修改 v2（原因）」，用建立器 `revoke` 刪掉核准憑證，再重新送審；規格審計留言「計畫已核准 v2（YYYY-MM-DD，審計員：<模型>）」後，由規格審計照第 9 項重新 `create`，實作者 `verify` 通過才繼續；之後再改依序用 v3、v4。規格審計退回時不自己改：依留言修改、重做 5 項自審後再送。核准到手、規格審計已照第 9 項建好憑證、相依條件也確認後，照步驟 2 建 worktree、分支與狀態檔（誰先 `verify`、誰建照步驟 2 第 ② 項），然後進步驟 4。
9. **核准憑證**（給階段 Guard）：規格審計留言「計畫已核准」後，由留下這則留言的規格審計，在核准後自己依這則 Linear 留言用核准憑證建立器 `create` 憑證，不請 Eddie 手建，也不等使用者在對話裡另外同意。
   - **實作者 MUST NOT `create` 或恢復憑證**，在這些情況下一樣：Guard 擋下寫檔、核准目錄只有舊格式核准檔、憑證遺失、雜湊不符、`verify` 回 `recreate`。實作者只用 `verify` 檢查；結果不是通過就停下，在 Plan 留言請規格審計處理，不開工、不繼續寫檔。即使使用者催促、Linear 上核准留言明明存在，也不例外。
   - **規格審計與實作者不在同一個執行環境時**（不同電腦、Orca 的遠端 VM 或 SSH 主機）：憑證 MUST 由規格審計在**實作者的執行環境**裡 `create`，也就是實作者的 worktree 所在、Guard 實際執行的那台機器（Eddie 2026-12-16 決定）。在規格審計自己機器上建的憑證，實作者那邊的 Guard 讀不到，不算建好。建立者仍是規格審計：實作者 MUST NOT 因為憑證在別台機器就自己 `create`，也 MUST NOT 把憑證檔從別台機器複製過來。規格審計進不了實作者的環境時，雙方都停下，在 Plan 留言告訴 Eddie。為什麼：核准憑證是本機快取，要放在 Guard 讀得到的地方才有用；由被擋的人自己產生或搬運憑證，建立者與檢查者分開這件事就沒了。
   - 有效的核准留言：在對應的 Plan 上；作者在核准者名單內（Linear user ID `f7c5792e-6252-49dd-8210-b15b30c5229d`，或 Multica Gatekeeper agent id `2c8a076b-e4c0-4fc7-81b9-3ea21cd3ac82`，見 guard.md「有效的核准留言」）；文字開頭是「計畫已核准（YYYY-MM-DD，審計員：<模型>）」或「計畫已核准 vN（…）」；依 `createdAt` 由舊到新看，「計畫已修改 vN」之後要有版號 ≥ N 的核准、「核准撤回」之後要有新的核准。
   - 做法（規格審計）：取 Plan 描述與全部留言。**新版 Linear MCP 憑證輸入只實測過 `verify` 一筆**（2026-12-23，`references/open-items.md`「Linear MCP 憑證輸入」）：回傳值 MUST 先照那一項的轉換步驟轉換，不能直接用。用轉換結果新核發（`create`）、有回覆的留言、其他富文字與舊版憑證都還沒驗證；遇到這些情況，又沒有其他已驗證來源時，不用新版回傳建立或驗證憑證，停下回報。以下只適用已驗證的來源（MUST NOT 用 `orca linear issue` 的描述：兩個來源對 issue 提及的寫法不同，建立器不把它們當成相同，雜湊會和實作者用 Linear MCP 算的不同；`create` 與之後每一次 `verify` 都用同一個來源。E-622，2026-12-18：憑證用 `orca linear issue --json` 的描述建立，雜湊 `1737391f…`，實作者用 Linear MCP 的描述算出 `7d7efba5…`，`verify` exit 1、未開工。兩種原文的實際形狀還沒逐字比對，見 `references/open-items.md`；已經用錯來源時的重建見步驟 4「來源不同時的重建」），寫成 repo 外的暫存 JSON（例 `%TEMP%/E-<Plan 編號>-approval.json`，格式見 `guard.md`「建立器用法」），執行 `node "$HOME/.claude/hooks/skillshare/elf-guard/elf-approval.cjs" create --plan E-<Plan 編號> --input <暫存 JSON>`；把 stdout 的稽核摘要留言到 Plan，再刪掉暫存 JSON。
   - 建立器拒絕（exit 1）或 Linear 讀不到時：規格審計不建立，回報 Eddie；實作者不開工。
   - 只透過建立器碰核准憑證：不用 Write／Edit／Bash／PowerShell 直接讀寫或刪除核准目錄，指令裡也不寫核准目錄的路徑（Guard 會擋）。要確認憑證內容時用 Read。
   - user ID 比對只能排除其他帳號，不是防止 AI 自我核准的安全邊界，限制說明見 `guard.md`「有效的核准留言」。
   - 為什麼：Eddie 只在 Linear 寫核准，對話外沒有第二份要手動同步的紀錄；建立器只寫這一張 Plan 的憑證，比開放核准目錄更不容易誤寫其他 Plan。建立者是規格審計、檢查者是實作者，實作者就不能自己產生讓自己的 Guard 放行的憑證；Guard 擋下或 `verify` 不通過時，多半是核准失效或憑證缺漏，由核准的人判斷，不由被擋的人補。

   **核准撤回**：Eddie 在 Plan 留言「核准撤回」後，AI 在下一個驗證時點（見步驟 4）發現，立刻用建立器 `revoke --plan E-<Plan 編號> --reason <原因>` 刪掉憑證、停止實作、在 Plan 留言；撤回不需要再問使用者同意。要立即停止時由 Eddie 在對話通知該 session。為什麼：Guard 讀不到 Linear，撤回只能靠 AI 在驗證時點發現。

**同一個 Spec 底下增加 Plan**（elf-team-rule 規則 17）：寫計畫時發現工作量要拆，或執行中依規則 17 受控拆分時：

- 套模板 `Plan 實作計畫` 建子 issue：parent 為該 Spec、label `Plan`、狀態 待規劃、負責人與專案同 Spec，標題 `[Plan] 主題`。
- 設新 Plan 的 estimate，把 Spec 的 estimate 改成各 Plan 加總；Plan 之間有先後就用 blocked by。不寫「## 並行」。
- Spec 的驗收條件逐條在結尾標明由哪張 Plan 勾，例 `（E-387）`。
- 新 Plan 只寫計畫；碰到 Spec 沒涵蓋的設計，回步驟 1 和使用者談，不在 Plan 裡自己決定。
- 同一個 Spec 底下的 Plan 是一個群組（規則 17「Plan 群組」）：全組都寫完（範圍、Task、檔案、驗證、相依）才一起送審，並在 Spec 寫一行 `疊加順序：E-<第一張> → E-<第二張> → …`，只列實際疊加的 Plan，沒有相依的可以同時派（Linear《流程步驟 2》「先後順序」）。為什麼：規格審計要看到整件事的切法才審得出相依與遺漏。
- 群組裡每張 Plan 都要先在 Linear 寫完、全組一起送審；這就是一般規則，每張都在全組核准、自己的憑證 `verify` 通過、輪到它開工前才做步驟 2（worktree、基線、狀態檔）。
- 主線派工後需拆單時，實作者停在安全點，將 Plan、版本、原因與證據交回 Dispatcher，由 Dispatcher 暫停全組並退回 Spec auditor，再由 Spec auditor 交 Spec drafting 拆單。執行中拆分照規則 17「群組的受控拆分與退出」：先暫停整個群組；後續 Plan 都沒建 worktree、分支、也沒開工才可插入新 Plan，否則停下請 Eddie 決定，不自行插入、重排或 rebase。原 Plan 照第 8 項留言「計畫已修改 vN」重新送審，新 Plan 獨立寫計畫與送審；恢復前全組重新符合核准與憑證條件。群組中途取消或退出一張 Plan 也先問 Eddie。
