# 待確認

（文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

以下寫法依上游文件或推論，還沒在 Eddie 的機器實測。實測前照下列做法；結果不同時以實測為準，更新本節並刪掉該項。標「已決議」的項目是規則已定、只剩括號裡寫的部分未定或未測。

- **模型級別對應的模型名稱**：「最便宜／中階／最強」在 Eddie 的環境（經 omniroute）各對應哪個模型名稱，以 Agent 工具 `model` 參數實際接受的值為準。確認前派發時寫 Agent 工具列出的名稱，留言寫實際用的名稱。代理程式不一定答得出自己的模型：2026-10-22 三個 Codex 子代理都只回報「無法確認」，所以派發參數不能當成已驗證的執行模型名稱。Claude Code／omniroute 的對應沒能實測。
- **派發參數覆蓋 `model: inherit`**：依 Claude Code 文件，Agent 工具的 `model` 參數優先於 agent 檔的 `model`。確認前，派出後看隊友回報的模型名稱，不符就停下來回報使用者。還沒在 Claude Code 原生 Agent 上實測。
- **`EnterWorktree` 的 `path` 參數**：Eddie 的 Claude Code 版本是否已有。依 Claude Code 文件，從啟動目錄第一次切換時才能切到 repo 外的 worktree；session 已經在別的 worktree 裡時，只能切到 `.claude/worktrees/` 底下，這時改開新 session。沒有 `path` 參數時改用 `cd`，但 session 的專案設定（CLAUDE.md、記憶）不會跟著切換。還沒實測。
- **未導入 dev／release 的 repo 的收尾**（已決議，見 elf-team-rule 規則 19「沒有 `release` 的 repo」）：worktree 與分支一律保留、列在收尾留言，等該 repo 導入 dev／release、這些提交進了 `origin/release` 之後，由維運（`Ops`）機器人在 Eddie 要它清時照規則 19 清理；使用者在對話裡說「刪吧」不算授權。還沒決定的：要核對哪一份證據（elf-team-rule 待確認 8），決定之前先停下來問 Eddie。
- **延後項目要不要抄進 PR 描述**：未定，等 Eddie 決定。上游 v7.1.0 起，finishing-a-development-branch 把執行者最後訊息裡延後的 Minor 與擱置的發現抄進 PR 描述的「Deferred items」。本團隊這些內容留在 Plan 的「Rulings I made」總表與後續清單（步驟 5-1），PR 描述只寫 Plan 編號；審查的 minor 在本單修好，不抄進 PR 描述，這裡只剩擱置的發現與裁決。決定前照「與上游 superpowers 的分工」表那一列，PR 描述不加這一段。
- **hotfix 的保險①**（已決議，elf-team-rule 規則 25）：每個 hotfix 都對 `release` 開草稿 PR，PR 審查在它上面做，不用 GitHub 合併，仍用快轉發版。PR 審查在 base 為 `release` 的草稿 PR 上能不能運作還沒實測（elf-team-rule 待確認 7）。
- **規格草擬與規格審計的 handoff 交接**（只做過初步測試）：從另開的 Orca 終端機送測試訊息時，送出方收到帶原 message ID 的回覆，但機器人端只看得到 `Bash` 與 `NO_REPLY`，喚醒與回覆的時間沒有直接證據（`references/orca-test-records.md`）。還沒測機器人對機器人送出，也還沒用真的 Spec／Plan 跑完整個循環。對方沒回應時的做法照 `references/orca-handoff.md`（現行交統籌，Linear《流程總覽》「何時停下來」）；Eddie 中斷機器人或要求修改不算退回次數。實測後更新本項。
- **規格審計與實作者不在同一台機器時如何建立核准憑證**（已決議，步驟 3 第 9 項：由規格審計在實作者的執行環境建立）：規格審計（Orca 機器人）實際要怎麼進到實作者的遠端環境執行建立器，還沒有走過；可跨環境驗證的簽章憑證是之後才評估的方向，現在沒有。`docs/superpowers/guard.md` 其餘的建立者說明尚未對齊本 skill，另外處理。
- **拆檔後會不會漏讀規則**（2026-12-18 實測，每題只跑一次）：4 個壓力情境的 AI 都自己讀了對應步驟的檔案。`plan-group-a-done-b-not-started` 裡，拆分前的版本另外指出「審查者與實作者用同一個模型」，拆分後兩次都沒指出，無法確定是拆分的影響還是隨機差異。同一題的評分項比「前端畫面要附截圖」的規則早寫，題目要另外更新。
- **Linear MCP 憑證輸入：留言有沒有回覆，`create` 與 `verify` 都已實測，其餘未驗**（實測 2026-12-23、24、25）。一般讀取可用 `RetrieveEntities`，欄位先查 `DescribeEntityTypes`。工具回傳有實體外層、分頁與巢狀回覆，不能直接拿回傳值執行 `create` 或 `verify`，要先照下面的步驟轉換。
  - **實測範圍**：① E-631 v4（父 Spec E-596）、它既有的 prose-v2 憑證、27 則留言且每則都沒有回覆。轉換後 `verify` exit 0；把描述裡的一個字改掉的反例 exit 1（原因是 Plan 描述雜湊不符），留言不動。這次沒有執行 `create` 或 `revoke`。② 2026-12-25 的 E-725 v3（34 則留言加 4 則回覆）與 E-726 v3（38 則加 4 則），父 Spec E-664，prose-v2。每張用 `RetrieveEntities` 讀兩次：一次每頁 100 則留言、50 則回覆，一次每頁 30 則留言、3 則回覆，所以有一則回覆在回覆的第二頁。兩次轉換出的檔案逐位元組相同，留言 ID 與時間也和 `orca linear issue --comments --json` 相同。用第一次的檔案 `create`、第二次的 `verify`，`--approvals-dir` 指向用完即刪的暫存資料夾，兩張都 exit 0；沒有建立真的憑證。反例：少一頁留言或一頁回覆時轉換程式停下（exit 1）；描述改一個字，或把最後一則回覆改成「計畫已修改 v4」、「核准撤回」或另一則核准，`verify` 都 exit 1，所以找有效的核准留言時回覆有算進去。通過只證明這筆輸入轉換後的正規化雜湊與憑證相同，不代表其他 Plan 已核准、相依已解除或可以派工。`verify` 不寫憑證或稽核檔。
  - **`create` 的實測**：E-725、E-741 的核准憑證稽核留言（2026-12-23、24）記錄用 Linear MCP `RetrieveEntities` 以兩種分頁大小讀全文與全部留言，在原執行環境 `create`、`verify` 都 exit 0；E-741 記明沒有巢狀回覆。
  - **轉換步驟**：① 用 `RetrieveEntities` 讀 Issue：`identifier`、`parentIssue` 的 `identifier`、完整保留格式的 `description`、`comments`；每則留言取 `id`、`body`、`createdAt`、`author.id` 與 `replies`（回覆取同樣四欄）。② 依每頁的 `hasMore` 用 offset 加 count 續取到 `hasMore=false`；每一串回覆也要讀完全部分頁，讀不全就停。③ 憑證沒有存留言總數，所以另用不同的分頁大小再讀一次，兩次的留言 ID 與順序要完全相同。④ 去掉實體外層：`identifier` → `plan`、`parentIssue.identifier` → `spec`、`description` → `description`，把各頁留言與回覆攤平成一個 `comments` 陣列，每則只留 `id`、`body`、`createdAt`、`author.id`；時間字串與內文照原樣，不改寫、不重新排版。轉換時發現資料在兩次讀取之間變了就停。⑤ 照步驟 3 第 9 項寫成 repo 外的暫存 JSON，再跑 `verify`。實測用的轉換程式不在本 repo。
  - **仍未驗證**：上面這幾張 Plan 的描述與留言沒有出現的其他富文字型態；prose-v2 以前的舊版憑證。這些情況照步驟 3 第 9 項與步驟 4「開工」：沒有已驗證的來源就停下回報，不用新版回傳建立、撤回或重建憑證。
- **Linear MCP 與 `orca linear issue` 的描述原文差在哪裡**（2026-12-25 部分查明）：E-763 兩個來源逐行比，81 行只差一行：同一個 issue 提及，Linear MCP 回 `<issue id="…" label="E-<n>" href="…" />`，`orca linear issue --json` 回 Markdown 連結 `[E-<n>](https://linear.app/…)`；E-556 也只差 4 個提及。用 orca 的描述算出的雜湊正好是核准時的憑證。E-622 兩邊雜湊不同（只有 0 個 `<issue` 標籤與 3 個 `linear.app` 連結的紀錄），很可能也是這個原因，但沒有拿 E-622 驗。**仍未查證**：提及以外的其他富文字型態兩邊會不會也不同；Multica（`multica issue get <單號> --output json` 的 `description`）和 Linear MCP 是否相同。所以 `docs/superpowers/guard.md`「建立器用法」照舊只用 Linear MCP，同一張 Plan 的 `create` 與 `verify` 不混用來源。`verify` 對 `prose-v2` 憑證另外比對的「提及換回單號」雜湊（Eddie 2026-12-25 item 1272 選「兩件都改」），是用來處理勾選時 Linear 把純文字轉成提及，不是為了開放 orca 來源。步驟 4「來源不同時的重建」還沒有照寫定的三步走過。
- **勾選時 Linear 把純文字單號轉成提及**（2026-12-25 查明一部分）：E-556、E-763 都是實作者勾選時，Linear 存檔把被改寫清單裡散文中的純文字 `E-<n>` 轉成提及，同時自動加上 related issue；寫回純文字也會再被轉回（E-556）。inline code 裡的單號沒有被轉。處理方式已定：`verify` 多比一種雜湊，寫計畫時清單裡的單號寫成 inline code（步驟 3）。**仍未查證**：(1) 實作者用的寫入工具（推定是 Linear MCP `UpdateIssue` 的 `patch`，留言沒寫）；(2) 轉換範圍是被改到的整個清單，還是 patch 碰到的那一段（E-556 只勾 5.1、5.2，沒勾的 5.4、5.5 也被轉）；(3) 用 Linear 畫面直接點方框、或用 `orca linear save-issue` 寫入，會不會也轉；(4) 被提及的單換 team 後，MCP 讀回的 `label` 會不會跟著變（會的話，`verify` 會失敗要停下，不會誤放行）。(5) PR 引用（E-618，2026-12-25）：純文字 `PR #322` 被轉成 `<pull-request …/>`，下一次存檔 `label` 又從 `elf-express/nginxWebUI#322` 換成 PR 標題，工具不處理（Eddie 2026-12-25 item 1425 選「只改寫法」）；inline code 裡的 PR 引用不會被轉，只有間接證據（E-618 第 711 行的 `` `elf-express/nginxWebUI#322` `` 所在清單後來勾過幾步，它沒有被轉），沒有直接測過。
- **統籌當總負責**：還沒實際走過。要確認：統籌正在派工時收到「交接無回應」會不會來不及在 5 分鐘內回「收到」、hotfix 與版號單核准的通知量會不會太多、代為再通知時對方會不會當成重複而不做。實測後更新本項。
- **共用群組 `elf-team`**：Eddie 2026-12-25 決定只用這一個群組，成員是全部機器人，其他群組不再使用（`references/orca-handoff.md`「群組對話只能交給同群組的成員」）。這個群組裡的交接 2026-12-25 已實際做過（例如 Docs upkeep 交統籌審 PR #270）；Orca 官方文件沒有寫群組人數上限（2026-12-20 查 `orca.dev/docs/bots`）。交接失敗時停下告訴 Eddie。
- **決定 3（小修正單改走主線）與之後幾次決定留下的待確認**（這些地方兩種寫法都說得通、會改變流程，規則先照括號裡的寫法，等 Eddie 確認）：
  1. **已決議**：走哪條路照 Linear《流程總覽》「先判斷走哪條路」；不再新開小修正單；hotfix 單與版號單由統籌派工，模型和主線一樣照難度套固定組合、必要時才出派工模型卡（`references/orca-hotfix-version-tickets.md`「派工與開工」）。
  2. **已結案**：hotfix 由主線角色處理，先試車再審（elf-team-rule `references/08-hotfix.md`、`references/orca-handoff-pr.md`「hotfix」）。開草稿 PR 的時點見第 9 項。
  3. **群組已決議**：Orca 上只用 `elf-team`，其他群組由 Eddie 解散（Eddie 2026-12-25，`references/orca-handoff.md`）。仍待決：已建立的停用角色要不要刪（先不刪機器人）。
  4. `extras/orca-bots/templates/`（現在在 elf-team-tools）裡規格草擬、規格審計、統籌、PR 審查、發版審查等範本，還寫著試車組、修復組的送審對象與分工，要另外更新。elf-team-rules 與 elf-team-tools 的例外（elf-team-rule 規則 39）已寫進範本（`dispatcher/SOUL.md` 統籌合併與發版的例外、`release-review/SOUL.md`「elf-team-rules and elf-team-tools: no release card」）。
  5. **已結案**：試車改在合併前（Eddie 2026-12-28）：沒有相依的試那張草稿 PR，有相依的在最後一張 Plan 的分支上連整份 Spec 一起試；合併後不再整組試車（`references/spec-verification.md` 第三節）。
  6. **已結案**：規則以 elf-team-rules 與 elf-team-tools 為準，Linear 只描述過程，兩邊不一致時以這兩個 repo 為準（Eddie 2026-12-28）。
  7. **已結案**：自動審查通過後不通知 PR 審查，實作者交試車員；有相依的上一家開草稿 PR 時就直接通知下一家，不通知統籌（Eddie 2026-12-28，`references/orca-handoff-pr.md`）。
  8. **已決議**：hotfix 單與版號單是 Linear《流程總覽》「先判斷走哪條路」的兩列，不是小修正單（`references/orca-hotfix-version-tickets.md`）；標題、標籤與字樣見第 15 項。
  9. **已決議**：草稿 PR 一律由實作者開（hotfix 對 `release`），開了之後追蹤自動 code review、再交試車員，試車通過後才交 PR 審查（Eddie 2026-12-28）。不能審草稿的 repo 照分支規範由負責 session 為啟動審查轉 ready（elf-team-rule `references/08-hotfix.md`「發佈順序」）。
  10. 實作者交「請確認 bug」的時點：實作者成功時不會被叫回，所以在交試車時一併送出（`references/orca-no-new-tickets.md` 第 4 點）。這是配合改動的寫法，不是 Eddie 的決定，待確認。
  11. **已結案**：範本已不再開小修正單，只保留 hotfix 單與版號單沿用的 subject 字樣（`送審：小修正`、`E-<n> 小修正已核准，請派工`），與規則庫一致。
  12. **已結案**：設計階段統籌的監看卡拿掉（Eddie 2026-12-28）；統籌派工後照點數追進度（`references/orca-dispatch-model.md`「照點數追進度」）。
  13. **待 Eddie 決定**：群組裡已有 Plan 派工、之後才補核准的 Plan，寫與審的模型怎麼選。
  14. **已結案**：統籌一開始就把同一個 Spec 的 Plan 全部派出去；沒有相依的從 `origin/dev` 開；有相依的等上一家開草稿 PR 的通知、從通知裡的完整 SHA 開，base 是上一家的分支，上一家合入後改成 `dev`（Eddie 2026-12-28；elf-team-rule `references/06-plan-groups.md`）。
  15. hotfix 的開單條件已決議（Linear《流程總覽》「先判斷走哪條路」第 4 列）。**待 Eddie 決定**：`[修正]`／`Spec+Plan` 仍會被巡檢 R3 認成小修正，hotfix 單與版號單的標籤、送審名稱怎麼處理？（`references/orca-hotfix-version-tickets.md`）
  16. **已結案**（2026-12-25 定案的流程圖：版號單走「同第三段（從第 4 步開始）」）：版號單沒有父 Spec，試車照「只有一張時就是那一張」連單上全部驗收條件一起試；合進 `dev` 後由 PR 審查直接通知發版審查，發版卡照舊由 Eddie 選（`references/orca-hotfix-version-tickets.md`）。
  17. **待確認**：Orca 內建瀏覽器能不能直接連到沒有公開埠的 Sandbox，還沒有實測，只是從現有連線方式推論連不到。Vercel Sandbox 試車的其他做法已寫進 `references/step-6-verification.md`「試車在哪裡做」；在 Sandbox 裡操作 Chromium、存檔與送即時畫面的指令由試車員寫在它自己的 skill，規範裡不寫指令、尺寸、幀率或時限。
  18. **已結案**：試車員或 PR 審查回了「收到」卻一直沒有結果時，由統籌追，各 1 小時，從對方回「收到」起算；超過先問一次，再過 1 小時還沒有結果就告訴 Eddie（Eddie 2026-12-29：「由統籌一起追，試車員和 PR 審查各 1 小時」；同日在統籌的卡上確認 1 小時、先前卡上的 2 小時作廢，並選「可以：從回「收到」起算，超過先問一次，再過同樣時間告訴我」；`references/orca-dispatch-model.md`「照點數追進度」）。
  19. **已結案**：第 18 項的 1 小時，起算時間看統籌自己收到那封「收到」回信的時間（Eddie 2026-12-29 在卡上選：「看統籌自己收到那封「收到」回信的時間」；`references/orca-dispatch-model.md`「照點數追進度」）。
  20. **已結案**：試車員或 PR 審查退回、送件者改好重送時，重新起算，每次重送對方回「收到」後再算 1 小時（Eddie 2026-12-29 在卡上選：「重新起算：每次重送對方回「收到」後再算 1 小時」；`references/orca-dispatch-model.md`「照點數追進度」）。
  21. **已結案**：試車員與 PR 審查回「收到」時，另送一則訊息給統籌，標題「收到副本：<原 subject>」，內文只寫幾點回的「收到」，第 19 項的起算就看這一份；統籌不回「收到」，不算交接；退回重送後的那次也一樣（Eddie 2026-12-29 在卡上選：「要：回「收到」時也送一份給統籌，起算點明確」「另送一則訊息給統籌，標題寫「收到副本：」加原標題，內文只寫幾點回的「收到」」「不回：這一份只用來起算 1 小時，不算交接」；用會叫醒統籌的交接訊息送，統籌只記時間、不回，重複通知回的「收到，處理中」「收到，已審過」不送、不重新起算（同日在卡上選：「用會叫醒統籌的交接訊息送，統籌收到只記時間、不回」「不送：不是新的一次交接，不重新起算」）；`references/orca-handoff.md`）。
- **沒有 Spec 的 Plan 怎麼建核准憑證**（2026-12-28，已結案）：建立器 `scripts/elf-approval.cjs` 已支援。暫存 JSON 不放 `spec` 鍵就是沒有 Spec，憑證寫 `spec: none`；有放就必須是 `E-<數字>`，Guard 也只接受這兩種。做法見步驟 3 第 9 項與 `docs/superpowers/guard.md`「建立器用法」。
- **YouTrack 新單**（Eddie 2026-12-31）：新單的實際狀態與權限、維運單是否也經選項卡、核准憑證與 Guard 的相容性、分支與 commit 用的單號、附件上傳工具、圖上幾處沒寫明的角色與做法，都列在 `elf-superspec` 的 `references/standard-flow.md`「待確認」，碰到時照該檔停下，不在這裡重列。
