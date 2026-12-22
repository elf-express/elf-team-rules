# 待確認

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

以下寫法依上游文件或推論，還沒在 Eddie 的機器實測。實測前照下列做法；結果不同時以實測為準，更新本節並刪掉該項。標「已決議」的項目是規則已定、細節另開單，不是待實測。

- **模型級別對應的模型名稱**：「最便宜／中階／最強」在 Eddie 的環境（經 omniroute）各對應哪個模型名稱，以 Agent 工具 `model` 參數實際接受的值為準。確認前派發時寫 Agent 工具列出的名稱，留言寫實際用的名稱。 實測（2026-10-22）：沒能實測 Claude Code／omniroute 的對應；Codex 派發接受 gpt-6-luna、gpt-6.1-sol、gpt-6-astra，但三個子代理都只回報「無法確認」，不能把參數當成已驗證的執行模型名稱。
- **派發參數覆蓋 `model: inherit`**：依 Claude Code 文件，Agent 工具的 `model` 參數優先於 agent 檔的 `model`。確認前，派出後看隊友回報的模型名稱，不符就停下來回報使用者。 實測（2026-10-22）：沒能實測；本次 Codex 派發工具沒有選擇 elf-reviewer 角色的參數，一般子代理不能代替 Claude Code 原生 Agent 的角色覆寫測試。
- **`EnterWorktree` 的 `path` 參數**：Eddie 的 Claude Code 版本是否已有。依 Claude Code 文件，從啟動目錄第一次切換時才能切到 repo 外的 worktree；session 已經在別的 worktree 裡時，只能切到 `.claude/worktrees/` 底下，這時改開新 session。沒有 `path` 參數時改用 `cd`，但 session 的專案設定（CLAUDE.md、記憶）不會跟著切換。 實測（2026-10-22）：沒能實測；本次 session 從 Orca 的 .ocrca worktree 啟動，且 Codex 沒有 EnterWorktree 工具。逐指令指定 cwd 可進入 repo 外 worktree，但不等同 Claude Code 的 path 切換。
- **未導入 dev／release 的 repo 的收尾**（已決議 2026-10-25；清理方式 2026-12-16 由 Eddie 決定：暫時不清理，等該 repo 有 `release` 並發版後才清，到時候一樣由 Orca 的「工作區清理」機器人清）：這類 repo 沒有 `release` 分支，`release-cleanup` 以 `origin/release` 為準，規則 39 也只適用於有 `release` 的 repo，規則 19 的前提又是發版審計員留下的發版證據，所以步驟 7 的發版審計員與清理實作者流程不適用；PR 合併後 Plan 自動完成；規則 19 的時點與核對原本以有 `release` 為前提（原記載：worktree 與分支怎麼清、由誰清，規則沒有明定）。這不是待實測的項目，處理方式見 elf-team-rule 規則 19「沒有 `release` 的 repo」：worktree 與分支一律保留、列在收尾留言，等該 repo 導入 dev／release、這些提交進了 `origin/release` 之後，由清理實作者（「工作區清理」機器人）在 Eddie 要它清時照規則 19 清理；要核對哪一份證據還沒決定（elf-team-rule 待確認 8），決定之前它先停下來問 Eddie；在那之前不刪，使用者在對話裡說「刪吧」不算授權。不再另開單設計以主線為準的清理方式。
- **延後項目要不要抄進 PR 描述**：未定，等 Eddie 決定。上游 v7.1.0 起，finishing-a-development-branch 把執行者最後訊息裡延後的 Minor 與擱置的發現抄進 PR 描述的「Deferred items」。本團隊這些內容留在 Plan 的「Rulings I made」總表與後續清單（步驟 5-1），PR 描述只寫 Plan 編號。審查的 Minor 合併後交錯誤調查確認（2026-12-19；原為修復組），不抄進 PR 描述；這裡只剩擱置的發現與裁決。決定前照「與上游 superpowers 的分工」表那一列，PR 描述不加這一段。
- **hotfix 的保險①**（已決議，Eddie 2026-12-16）：每個 hotfix 都對 `release` 開草稿 PR，PR 審查在它上面做，不用 GitHub 合併，仍用快轉發版（elf-team-rule 規則 25）。原記載「PR 審查要審哪個 PR 還沒有規則，碰到時停下問 Eddie」。還沒有 hotfix 照新規則走過，PR 審查在 base 為 `release` 的草稿 PR 上能不能運作未實測（elf-team-rule 待確認 7）。
- **規格草擬與規格審計的 handoff 交接**（Eddie 2026-12-17 決定，只做過初步測試）：2026-12-17 從另開的 Orca 終端機送測試訊息，送出方收到帶原 message ID 的回覆，但機器人端只看得到 `Bash` 與 `NO_REPLY`，喚醒與回覆的時間沒有直接證據（`references/orca-test-records.md`）；還沒測機器人對機器人送出，也還沒用真的 Spec／Plan 跑完整個循環；對方要先回「收到」，5 分鐘沒回就再通知，連續 3 次都沒回就改通知 Eddie（Eddie 2026-12-17 決定）；Eddie 中斷機器人或要求修改不算退回次數（Eddie 2026-12-17 決定）。做法與細節見 `references/orca-handoff.md` 與 `references/orca-handoff-spec.md`，實測後更新本項。
- **規格審計與實作者不在同一台機器時如何建立核准憑證**（已決議，Eddie 2026-12-16）：由規格審計在實作者的執行環境建立，已寫進步驟 3 第 9 項。原記載「未定；確認前實作者停下，在 Plan 留言請規格審計處理」。未實測：規格審計（Orca 機器人）實際要怎麼進到實作者的遠端環境執行建立器，還沒有走過；可跨環境驗證的簽章憑證是之後才評估的方向，現在沒有。`docs/superpowers/guard.md` 談多台機器的兩句已補上「由規格審計建立」（3.5.1）；其餘的建立者說明尚未對齊本 skill，另開單處理。
- **拆檔後會不會漏讀規則**（2026-12-18，3.8.0 拆成各步驟一檔時實測，每題只跑一次）：4 個壓力情境的 AI 都自己讀了對應步驟的檔案。`plan-group-a-done-b-not-started` 裡，拆分前的版本另外指出「審查者與實作者用同一個模型」，拆分後兩次都沒指出；無法確定是拆分的影響還是隨機差異。同一題的評分項比「前端畫面要附截圖」的規則早寫，拆分前後都會因缺截圖判定不可交接，題目要另外更新。
- **Linear MCP 憑證輸入：`verify` 有一筆實測，其餘未驗**（實測 2026-12-23）。一般讀取可用 `RetrieveEntities`，欄位先查 `DescribeEntityTypes`。工具回傳有實體外層、分頁與巢狀回覆，不能直接拿回傳值執行 `create` 或 `verify`，要先照下面的步驟轉換。
  - **實測範圍**：只有一張 Plan（E-631 v4，父 Spec E-596）、它既有的 prose-v2 憑證、27 則留言且每則都沒有回覆。轉換後 `verify` exit 0；把描述裡的一個字改掉的反例 exit 1（原因是 Plan 描述雜湊不符），留言不動。通過只證明這筆輸入轉換後的正規化雜湊與憑證相同，不代表其他 Plan 已核准、相依已解除或可以派工。建立器只讀不寫：`verify` 不寫憑證或稽核檔，實測也沒有執行 `create` 或 `revoke`。
  - **轉換步驟**：① 用 `RetrieveEntities` 讀 Issue：`identifier`、`parentIssue` 的 `identifier`、完整保留格式的 `description`、`comments`；每則留言取 `id`、`body`、`createdAt`、`author.id` 與 `replies`（回覆取同樣四欄）。② 依每頁的 `hasMore` 用 offset 加 count 續取到 `hasMore=false`；每一串回覆也要讀完全部分頁，讀不全就停。③ 憑證沒有存留言總數，所以另用不同的分頁大小再讀一次，兩次的留言 ID 與順序要完全相同。④ 去掉實體外層：`identifier` → `plan`、`parentIssue.identifier` → `spec`、`description` → `description`，把各頁留言與回覆攤平成一個 `comments` 陣列，每則只留 `id`、`body`、`createdAt`、`author.id`；時間字串與內文照原樣，不改寫、不重新排版。轉換時發現資料在兩次讀取之間變了就停。⑤ 照步驟 3 第 9 項寫成 repo 外的暫存 JSON，再跑 `verify`。實測用的轉換程式不在本 repo。
  - **仍未驗證**：用轉換結果新核發（`create`）憑證；有回覆的留言（含回覆的分頁）；這張 Plan 的描述與留言沒有出現的其他富文字型態；prose-v2 以前的舊版憑證；其他 Plan。這些情況照步驟 3 第 9 項與步驟 4「開工」：沒有已驗證的來源就停下回報，不用新版回傳建立、撤回或重建憑證。
- **Linear MCP 與 `orca linear issue` 的描述原文差在哪裡**（2026-12-18，E-622）：已知的只有結果：同一張 Plan，用 `orca linear issue --json` 的描述建立的憑證雜湊是 `1737391f…`，用當時 Linear MCP 的描述算出 `7d7efba5…`；`orca linear issue E-622 --json` 的描述實測有 0 個 `<issue` 標籤、3 個 `linear.app` 連結。Linear MCP 回的原文是 `<issue id="…" label="…" href="…" />` 這個形狀，只引自 E-622 上規格審計與實作者的留言，沒有逐字比對過，也不知道除了 issue 提及以外還有沒有其他差異。Multica（`multica issue get <單號> --output json` 的 `description`）與 Linear MCP 的描述原文是否相同同樣沒有比對過；`docs/superpowers/guard.md`「建立器用法」因此寫明同一張 Plan 的 `create` 與 `verify` 不能混用來源。重現方法：對同一張單分別取新版 Linear MCP 與 `orca linear issue <單號> --json` 的 `description`，存成兩個檔再 `diff`。比對完才能決定要不要讓建立器把兩種寫法視為相同（會改雜湊，要新的 `plan_hash_version` 並相容舊憑證）；在那之前照步驟 3 第 9 項只用已驗證的同一 Linear MCP 來源。步驟 4「來源不同時的重建」也還沒有照寫定的三步走過：E-622 的憑證是在這條規則寫下之前重建的。
- **統籌當總負責**（Eddie 2026-12-20）：還沒實際走過。要確認：統籌正在派工時收到「交接無回應」會不會來不及在 5 分鐘內回「收到」、hotfix 與版號單核准的通知量會不會太多（原寫小修正核准）、代為再通知時對方會不會當成重複而不做。實測後更新本項。
- **17 個成員的共用群組對話**（2026-12-20 定為唯一群組，2026-12-21 改為三個分組群組之外的共用群組）：三個分組群組已建立，共用群組還沒建立、沒有實際交接過；Orca 官方文件沒有寫群組人數上限（2026-12-20 查 `orca.dev/docs/bots`）。建立時加不進去或交接失敗，停下告訴 Eddie，回頭改 `references/orca-handoff.md` 的成員名單。
- **組主管**（Eddie 2026-12-21）：2026-12-23 試車組、修復組停用後不再有組主管，交接卡住一律找統籌（`references/orca-handoff.md`「交接卡住先找統籌」），這一項的實測不再需要。原記載要確認組主管是否照「看單屬於哪一組」判斷、轉交統籌時會不會重複通知，以及文件維護在其他電腦不知道自己是組主管。
- **決定 3（小修正單改走主線）與之後兩次決定留下的待確認**（2026-12-23，卡 771、卡 781；這些地方兩種寫法都說得通、會改變流程，規則先照括號裡的寫法，等 Eddie 確認）：
  1. **待 Eddie 決定**：Linear《流程總覽》已寫要 commit 的走 Spec／Plan，例外只有 hotfix 與修改 `elf-team-rules` 規範技能；還沒涵蓋的例外與分工怎麼處理？卡 771 確定的是不再新開小修正單。hotfix 單與版號單見第 9 項。原記載：小修正單與 hotfix 由統籌派工後要不要也出派工模型卡。
  2. **已結案**（Eddie 2026-12-23，卡 771：「緊急修正改由主線角色處理，要不要先試車？」→「先試車再審」）：hotfix 由主線角色處理，先交試車員試車，通過後才送 PR 審查（elf-team-rule `references/08-hotfix.md`、`references/orca-handoff-pr.md`「hotfix」）。開草稿 PR 的時點怎麼放，見第 9 項。原記載：hotfix 要不要先試車、角色對應待確認。
  3. Orca 上 `Test Team`、`Fix Term` 分組群組，與共用群組成員名單（`references/orca-handoff.md`）要怎麼改；已建立的六個停用角色要不要刪（先不增刪成員、不刪機器人）。
  4. `extras/orca-bots/templates/` 裡試車員、錯誤調查、規格草擬、統籌、PR 審查等範本與停用角色的範本，還寫著試車組、修復組的送審對象與分工，要另外更新（本次只改 `workflow/`）。
  5. 疊加順序最後一張交試車前的整份 Spec 自驗，與全組合入後試車員對候選 `dev` SHA 的整體驗收，兩關都保留（`references/spec-verification.md` 第三節第 3 點）；要不要只留後者。
  6. **Linear 這次不改**（Eddie 2026-12-23，在主線群組：「linear後續我們再改版」；之後在卡 771 選「先擬修改稿給我看」）：Linear 團隊文件之後再改版，這次不改，先擬修改稿給 Eddie 看。這只描述本次 PR 的編輯範圍，不能蓋過即時的 Linear 正本，衝突時以 Linear 為準。原記載「同步前兩邊說法不同時怎麼處理待確認」。
  7. 草稿審查通過後怎麼通知實作者（卡 781 之後）：草稿 PR 由試車員送審，PR 審查的 reply 只到試車員。規則寫成：沒有下一張 Plan 時不通知；還有下一張時，PR 審查另送上手實作者一則 handoff 請他交下一棒（`references/orca-handoff-pr.md` 交接表）。只在有下一棒時通知，依據是規則 17「疊加分支」(4)；「只有需要修正才叫回負責人」是卡 781 e11575 的提案背景，不是選項，所以通知方式是推定；用 handoff 送、subject 的寫法是依原表「草稿審查通過：PR 審查 → 實作者」推定，待 Eddie 確認。
  8. hotfix 單與版號單不是小修正單的同義詞（2026-12-23 依卡 771 e11664 的解讀）：兩者原本借用小修正單格式的部分，改寫成各自獨立的說明（`references/orca-hotfix-version-tickets.md`）。這個解讀待 Eddie 確認；標題、標籤與字樣見第 15 項，派工模型卡見第 9 項。
  9. **待 Eddie 決定**：hotfix 的草稿 PR 何時開、由誰開、誰轉正式，hotfix 與版號單要不要出派工模型卡。有依據的只有卡 771「先試車再審」與規則 25（Eddie 2026-12-16：推送後對 `release` 開草稿 PR，負責的 session 可轉 ready）。
  10. 實作者交「請確認 bug」的時點（2026-12-23）：原本是「草稿審查通過、轉正式之後」，卡 781 起實作者成功時不會被叫回，改成交試車時一併送出（`references/orca-no-new-tickets.md` 第 4 點）。這是配合改動的寫法，不是 Eddie 的決定，待確認。
  11. 本次只改 `workflow/`：`extras/orca-bots/templates/` 裡開小修正單、草稿通過後由實作者轉正式的寫法（例如試車員、錯誤調查、規格草擬、PR 審查的範本）還沒改，要另外更新（同第 4 項）。
  12. **待 Eddie 決定**：派工之後，統籌的監看要追到什麼時候（設計階段的監看到 Spec auditor 發交接卡為止）。
  13. **待 Eddie 決定**：群組裡已有 Plan 派工、之後才補核准的 Plan，寫與審的模型怎麼選。
  14. **待 Eddie 決定**：同一個 Spec 裡彼此沒有相依的 Plan，要不要也排成一條線疊加（規則 17「Plan 群組」(2) 現寫「也排成一條線」；Eddie 只說每張各開一個 PR）。
  15. **待 Eddie 決定**：`[修正]`／`Spec+Plan` 仍會被巡檢 R3 認成小修正，hotfix 的三條門檻與版號單的標籤、送審名稱怎麼處理？（`references/orca-hotfix-version-tickets.md`）
  16. **待 Eddie 決定**：版號單沒有父 Spec，如何適用整體驗收？
