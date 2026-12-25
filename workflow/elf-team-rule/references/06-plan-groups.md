# 規則 17：同一個 Spec 的多張 Plan（Plan 群組、疊加分支、受控拆分）

（文中提到的其他規則對照 `SKILL.md` 同編號、同名標題，「待確認」對照 `references/open-items.md` 同編號。）

17. 預設一個 Spec 對應一個 Plan。Spec 定案後，Plan 因工作量大（規則 16）要拆時，MUST 在**同一個 Spec 底下增加 Plan**，不另開 Spec；新增的 Plan 只寫計畫，MUST NOT 重談規格，碰到 Spec 沒涵蓋的設計就回 Spec 談。只有要做 Spec「不做的事」列出的範圍，或拆出來的是另一個獨立需求時，才另開 `[Spec]`＋`[Plan]` 一組。
    為什麼：拆 Plan 是為了讓 AI 每次處理的 Task 不要太多，不是另一件事；放在同一個 Spec 底下才看得出要一起做哪些。
    每張 Plan、hotfix 單與版號單只屬於一類（前端、後端、DB）、只指定一位實作者，規則見 `elf-linear-superspec` 的 `references/orca-roles.md`「主線」。各條驗收只歸一張勾驗。

    拆分原則：優先按模組（不同業務領域分開）；其次按依賴（前置任務獨立成一個 Plan，完成並測試後再啟動後續）；拆完每份都要能獨立開發、測試、交付，太小不能獨立交付的就併入同角色的 Plan，當成其中一個 Task（打勾清單），不開子工作單。
    同一個 Spec 底下有兩張以上 Plan 時，MUST：(1) Spec 的驗收條件每一條結尾標明由哪張 Plan 勾（例 `（E-387）`），各 Plan 只勾自己的；(2) Spec 估點等於各 Plan 估點加總；(3) Plan 之間有先後就用 blocked by。這些 Plan 不寫規則 32 的「## 並行」（跨 Spec 才用）。
    為什麼：驗收條件不標 Plan，先完成的那張可能把別張的條件一起勾掉，或兩張都以為對方會勾；估點不加總，Spec 顯示的點數和底下的 Plan 對不上，看不出還剩多少；有先後卻不設 blocked by，其他 session 與巡檢看不出哪張要先做。
    **Plan 群組**：同一個 Spec 底下的所有 Plan 是一個群組，MUST：
    - (1) 全組 Plan 都寫完（範圍、Task、檔案、驗證、相依／blocked by）才一起送審；只寫完一張、其他「晚點補」不算寫完。
    - (2) Spec 寫一行固定格式的 `疊加順序：E-701 → E-702 → E-703`；只列實際疊加的 Plan，沒有相依的可以同時派（Linear《流程步驟 2》「先後順序」）。
    - (3) 全組每一張都有「計畫已核准」留言與有效的核准憑證（`elf-linear-superspec` 步驟 3 第 9 項）後，才開始實作任何一張；已核准的那張也要等。
    - (4) 統籌（Dispatcher）核對父 Spec、疊加順序、blocked by、全組核准與憑證，以及 Eddie 為每份 PR 選定的實作與審查模型。初始派工時指定各張的整合負責人與下一棒，逐張記錄來源 SHA、分支、PR、受審 SHA、證據與合併狀態。預先分工不得提前建樹或開工。

    為什麼（群組）：全組一起審計畫，才能先確認切法與相依。實作後每張各自審查、合併，讓每次審查聚焦於該張差異；試車整組只做一次，在含全組程式的 `dev` 上連整份 Spec 的驗收條件一起試（下面「整組試車」）。

    **疊加分支與直接交接**：本節與下一節適用於同一個 Spec 有兩張以上的主線正式 Plan。**單張**（只有一張 Plan 的 Spec、版號單）照舊先試車：自測後交試車員（Test driver）連單上全部驗收條件試車，有無畫面變更都要試，通過且遠端 head 等於試車 SHA 才由 Test driver 開草稿 PR、附試車報告交 PR review，失敗退原實作者、不開 PR；之後審查、CI 與合併照下面 (4)(6) 與「依序合併」(1)(2)，合併後 PR review 直接通知 Release review。hotfix 依規則 25（先試車再審）。同一個 Spec 的多張 Plan 每張各開一份 PR（Eddie 2026-12-23）。不再新開小修正單（要 commit 的走 Spec／Plan，Linear《流程總覽》）。
    - (1) 每張 Plan 用自己的分支、worktree 與狀態檔（規則 31、受控拆分 ⑦）。第一張用 `E-<Spec 編號>.yaml`，第二張起用 `E-<Plan 編號>.yaml`，不覆蓋前一張。依規則 31，同機由統籌先驗憑證，模型與相依齊備後建樹派工，實作者接手再驗；異機由實作者在執行環境先只驗並回報，驗過才定派工模型（必要時出派工模型卡），派工後才建樹（`elf-linear-superspec` 的 `references/step-2-worktree.md` 第 ② 項）。實際疊加的下一張，統籌在上手交付並回報後核對條件再正式派工。
    - (2) 沒有相依的各張都從最新 `origin/dev` 開、可同時派，PR 目標為 `dev`。有 blocked by 的等上游完成（Task 全勾、步驟 6 證據已留言、分支已推送、已回報統籌）再派：只等工作完成的從 `origin/dev` 開；要用到上游程式的從上游推送的完整 SHA 建樹（Linear《流程步驟 2》「先後順序」）。Plan 寫明要等上游合進 `dev` 的，照舊等合併，不等的只有試車。用 `orca worktree create … --branch '<本張分支>' --base-branch '<上游完整 SHA>'`；沒有 Orca 才用 `git worktree add <repo 外同層路徑> -b <本張分支> <上游完整 SHA>`。疊加的草稿 PR 暫以直接上游分支為 base，只審本張差異。若上游已合入，先核實 `origin/dev` 已包含交付 SHA，再以 `dev` 為 base。
    - (3) 各張 Task 完成、勾選並在 Linear 留步驟 6 自測證據後，實作者推送分支、自己開本張的草稿 PR（描述只寫本張 Plan 編號，base 照 (2)），用交接叫醒 PR review，回填 PR 連結並回報統籌（Plan、完整 SHA、PR）；確認 Plan 為「驗證中」，自動化未更新時手動補正（規則 10）。不再每張試車（Eddie 2026-12-25：「緊急更正一下nginxwebui測試時間很長每一個環節都送到test drive這樣時間不划算，改成整組開發玩在統一交test driver」，item 1322 再選「審過就先合進 dev，最後整組試車」）。要試車才驗得到的驗收條件（實際操作、錄影、要指定主機的項目），實作者不勾，在 Plan 留言逐條列為「待整組試車」；PR review 核對有列、不因沒有試車報告退回；這些條件在整組試車通過時由 Test driver 勾（「依序合併與整組發版」(3)）。DB 的 Plan，資料庫守門員在開 PR 前自己在臨時資料庫跑過腳本並留證據（`elf-linear-superspec` 的 `references/step-6-verification.md`「DB 腳本」）。
    - (4) PR review MUST 用全新會話及不同於所有實作模型的模型獨立審查。實際疊加時，上手實作者在 (3) 推送後，把完整 SHA 與證據**直接交給下手實作者**，同時回報統籌。交付父 Spec、兩張 Plan、遠端分支、完整 SHA、PR 連結、步驟 6 證據、介面及遷移異動、剩餘工作。不等上游的審查、CI、合併或發版；不經統籌轉交的只有 SHA 與證據。下一張仍由統籌核對條件後正式派工、留「已派工」，下手收到 SHA 不自行開工（Linear《流程步驟 2》「誰做」「先後順序」、v2 §5）。交接不授權合併。
    - (5) 接手者 MUST 核對核准憑證、上游遠端提交與新 worktree 的 HEAD，兩個提交都須等於交付 SHA。接續既有 worktree 時，確認上游 SHA 是本張 HEAD 的祖先並核對本張差異。缺提交、證據不全、基線不符、退修或其他必要前置未齊，暫停該相依鏈。Orca 的 `new-child` 只表示工作樹關係，`--deps` 和 `worker_done` 都不能代替驗證。
    - (6) 上游變動先暫停受影響的下游。PR review 將退修直接交回原實作者。合併前的 Critical、Important 與 CI／PR 檢查問題由原實作者在所屬分支與原 PR 修正（必要 CI 失敗先由原實作者在原 PR 查：這個 PR 造成的才修，不是或查不出原因的交 Eddie 決定，沒全綠不合併；`elf-linear-superspec` 的 `references/step-5-code-review.md`「必要 CI 失敗」），commit 註明所屬 Plan 並在該單留言，不另開 Spec 或修正單。修好後更新原 PR 送複審、重跑 CI，依 (4) 重新交付完整 SHA。依序同步下游，逐張重核差異、審查與 CI 後才恢復。保留他人修改，衝突或需改寫歷史時停下回報，不自行強推。Minor 不擋合併，合併後交試車員確認（`elf-linear-superspec` 的 `references/step-5-code-review.md`「Minor 的去處」）。
    - (7) 修法實質改動計畫時，在該 Plan 留「計畫已修改 vN」、撤回憑證。規格審計重新核准並 `create` 憑證後，實作者 `verify` 通過才繼續。

    為什麼（疊加）：分支名稱可以指向新提交。固定交付 SHA 才能確認下游接到的版本有相符的自測證據；上游之後再變，由 (6) 暫停並同步下游。

    **依序合併與整組發版**：
    - (1) 實際疊加的 PR 由 PR review 按疊加順序處理；沒有相依或只等工作完成（blocked by，PR 不依賴上游變更）、對 `dev` 的 PR，初審通過後只核本張 diff、head 與必要 CI，不等上游合入，可先轉正式；轉正式後仍要獨立複審，必要 CI 通過且沒有阻塞問題（沒有未解決的 Critical 或 Important），才出合併卡（Linear《流程步驟 2》「先後順序」與《流程步驟 5》第 8、9 點合讀）。直接上游合入 `dev` 後，核實遠端合併提交與交付 SHA，將下游 PR 的 base 改為 `dev`。MUST NOT 把下游合入上游分支，保留仍被引用的分支。改 base 的各張照舊吸收最新 `origin/dev`（實際疊加不受規則 11「`dev` 前進時」(2) 限制），確認差異只有預期變更。依新 base 與最新 head 重新審查並重跑必要 CI，提交變更即重測並依上段 (6) 處理下游。通過後由 PR review 轉正式並安排獨立複審（成功不叫回實作者，要修正才退回），最終複審通過才請 Eddie 以 merge commit 合併至 `dev`（規則 37），AI 不自行合併。
    - (2) 每張合併後核實遠端提交，回填 Linear 證據，Plan 維持「驗證中」，Spec 維持「進行中」。PR review 確認合併後不送 Test driver「已合併」（Minor 確認照舊交 Test driver）；確認全組必要 PR 都已合入後，由 PR review 通知 Test driver 整組試車（`E-<Spec> 請整組試車 <origin/dev 完整 SHA>`，附各張 PR 與合併提交），不再通知 Release review；還有別張沒合入就不通知。只有別張單在等這張合進 `dev` 時，才多通知 Dispatcher 一次，同一份 Spec 內的相依不因此通知（Linear《流程步驟 5》「Eddie 選 1 之後」第 2 點；條件見 `elf-linear-superspec` 的 `references/orca-handoff-pr.md`「別張單在等這次合併」）。
    - (3) **整組試車**：Test driver 取一個 `origin/dev` 的完整 SHA，先核對各張的合併提交都在裡面（每一張 `git merge-base --is-ancestor <合併提交> <SHA>` 退出碼都是 0），在那個 SHA 上連整份 Spec 的驗收條件一起試一次；DB 的 Plan 的腳本在這次再跑一次。試車報告逐條列出環境、指令、退出碼、通過與失敗數及證據，寫明受測 SHA 與各張合併提交。通過後由 Test driver 勾各張「待整組試車」的驗收條件（附試車報告連結），再通知 Release review（`E-<Spec> 整組試車通過 <SHA> <試車報告連結>`）。沒通過只退出問題的那張的原實作者（`E-<Plan> 整組試車未過（<SHA>）<試車報告連結>`）：它已合併，所以開關聯修正 PR，重走審查、CI 與合併，不個別試車；說不出是哪一張的，交統籌（`E-<Spec> 整組試車未過，不是單一張 <試車報告連結>`）由它分派。修正 PR 合入後，PR review 照 (2) 再通知 Test driver；Test driver 在新的 `dev` SHA 上只重試受影響的部分與依賴它的驗收條件，報告寫明重試範圍與理由。合併後不再另外驗收。
    - (4) Release review 確認必要 PR 全部合入、有整組試車通過的報告（單張是開 PR 前那份試車報告）與 PR review 結論，再核對 `release` 到候選提交的全部變更與檢查。沒有這份報告不出發版卡。夾帶其他未完成的 Spec 時整批暫緩。候選 SHA 在試車後又改變時，重新核對變更範圍與檢查，不重做試車。全部符合才出發版卡，由 Eddie 另行核准發版（規則 39）。
    - (5) 上線後由 Release review 直接通知 Security check，檢查結果只私報 Eddie。核實部署或派發生效，補齊必要驗收證據，依規則 10 的三個條件核對各張合併提交，逐張手動改為「已完成」並留言證據。Spec 沒有自動關閉時手動設定並留言。

    為什麼（發版）：各張 PR 通過只證明各自的差異，合併後的候選提交還可能包含其他 Spec，必須核對整批內容與驗收結果。
    為什麼（整組試車）：逐張試車在 nginxWebUI 花太多時間（Eddie 2026-12-25 的原話見「疊加分支」(3)）；代價是 `dev` 上會有還沒試車的程式、試車發現的問題要另開關聯修正 PR，Eddie 在 item 1322 看過這兩點才選。
    過渡（Eddie 2026-12-25，item 1322）：已經試過車或已開 PR 的 Plan 照舊流程走完。已核准的 Plan 描述裡還寫每張先試車的，試車時間照本條，描述不改、不重審，核准憑證照樣有效（例：E-621 的 4.3、4.4）。

    **群組的受控拆分與退出**：主線派工後需拆單時，實作者停在安全點，將 Plan、版本、原因與證據交回 Dispatcher，由 Dispatcher 暫停全組並退回 Spec auditor，再由 Spec auditor 交 Spec drafting 拆單。實作者與統籌不自行拆單。群組中途要受控拆分時，MUST 先暫停整個群組。後續 Plan 都還沒建 worktree、分支、也沒開工，才可以把新 Plan 插進疊加順序；任一後續 Plan 已有 worktree、分支或 commit，就停下請 Eddie 決定，MUST NOT 自行插入、重排或 rebase。恢復前，全組（含新 Plan）都要寫完，並重新符合 (3) 的核准與憑證條件。群組中途要取消一張 Plan、或某張驗證失敗要退出群組時，也停下問 Eddie。
    為什麼（群組拆分）：後續分支已存在時，插入或重排只能重建分支、改寫已推送的歷史，屬於破壞性操作（規則 13）。
    過渡：Plan 群組與疊加分支只適用於1.6.0 版發佈後才開始的多 Plan Spec；之前已個別合進 `dev` 的 Plan 不回頭改。
    提問範本：「目前此 Plan 下已有 X 個 Tasks，為避免開發進度延宕與上下文切換，建議在本 Spec 底下增加 [Plan B]，把 [範圍] 移過去。請問是否同意拆分？」
    **核准後或執行中拆分（受控拆分）**：實作時才發現低估，MUST 照下列做：
    - ① 停在 Task 邊界，已開始的 Task 不直接切成兩張單；
    - ② 原 Plan 保留已完成的 Task、commit、審查與留言紀錄；
    - ③ 只把尚未開始的完整工作移到新 Plan；
    - ④ 更新 Spec 的驗收條件歸屬與各 Plan 估點；
    - ⑤ 原 Plan 描述改動後，走「計畫已修改 vN」並重新核准；
    - ⑥ 新 Plan 獨立撰寫、審計與核准；
    - ⑦ 兩張 Plan 改同一批檔案就用 blocked by 排序；新 Plan 用自己的分支、worktree 與狀態檔；
    - ⑧ Task 中途才發現不能完成，先停在可說明的安全點、該 Task 維持未完成，重新規劃並核准後才繼續。

    為什麼（受控拆分）：只允許寫 Plan 時拆，實作時才發現低估就只剩硬塞進原 Plan，或違規擴大範圍。
    另開**兩組以上** `[Spec]`＋`[Plan]` 時，MUST：(1) 放在同一個專案；(2) 有先後順序的，用 blocked by 標出依賴。不建里程碑。
    為什麼：沒有 blocked by 就看不出哪張要先做。
    工作單結構 MUST 最多兩層：`[Spec]` → `[Plan]`，一張 Spec 預設一張 Plan，工作量大時可以有多張（見上）；**Plan 底下不開子工作單**，Task 一律是 Plan 描述裡的打勾清單。維持單一工作單、不套 Spec＋Plan 的只有：單純維運（維運單）、緊急修正（hotfix 單）與版號單；hotfix 單與版號單會 commit 到 repo，標題 `[修正] 主題`、label `Spec+Plan`，格式見 `elf-linear-superspec` 的 `references/orca-hotfix-version-tickets.md`。明確的錯誤修正與小型改善不再開小修正單，要 commit 的走 Spec／Plan（Linear《流程總覽》）；brainstorming 判斷為小變更時也不取消 Spec＋Plan。
    Label：階段 `Spec`／`Plan`／`Spec+Plan` 單選（`Spec+Plan` 用在 hotfix 單與版號單）；「工作類型」群組單選一個（`新功能`／`改善`／`錯誤`／`維運`），加在 Spec（單一工作單就加在該單），Plan 不另加；`稽核` 可另外加。
    為什麼：AI 依 label 與層級判斷流程走到哪一步；Task 拆成子工作單後要讀十幾張單才知道進度，最容易接不上。
