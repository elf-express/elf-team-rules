# 規則 17：同一個 Spec 的多張 Plan（疊加分支、依序合併）

（文中提到的其他規則對照 `SKILL.md` 同編號、同名標題，「待確認」對照 `references/open-items.md` 同編號。）

> **適用範圍**：本檔是仍在 Linear 的舊單的做法。YouTrack 新單照 `elf-superspec` 的 `references/standard-flow.md` 第三至十二段（Eddie 2026-12-31 流程圖），與本檔不同處（下游開工的時點、通知統籌、個別與整合試車、上游合併後同步 `dev` 再確認）以該檔為準；該檔沒寫到的細節（疊加分支的建樹與核對、交付 SHA、退修上限、受控拆分、「## 並行」）新單照本檔，寫「Linear」的地方讀成同一個 YouTrack 專案。

17. 估計 8 個 Task 以上才寫 Spec，不到 8 個只寫 Plan、每張各自驗收（規則 16，Eddie 2026-12-28）。沒有 Spec（不到 8 個 Task）時，拆成幾張各自驗收的 Plan，不補開 Spec：每張寫自己的驗收條件，相依寫在每張 Plan（順序上的上一家與下一家），用 blocked by 標出（Eddie 2026-12-28 流程圖：「不是，只寫計劃，兩張計劃各自獨立驗收」）；沒有 Spec 而有相依時，疊加分支、通知下一家、一起試車、依序合併照下面各節做，「整份 Spec 的驗收條件」改讀各張 Plan 的驗收條件；發版通知仍每張各一次。Spec 定案後，Plan 照類別與每張最多 5 個 Task 切（規則 16），MUST 都在**同一個 Spec 底下增加 Plan**，不另開 Spec；新增的 Plan 只寫計畫，MUST NOT 重談規格，碰到 Spec 沒涵蓋的設計就回 Spec 談。只有要做 Spec「不做的事」列出的範圍，或拆出來的是另一個獨立需求時，才另開一組。
    為什麼：拆 Plan 是為了讓 AI 每次處理的 Task 不要太多，不是另一件事；放在同一個 Spec 底下才看得出要一起做哪些。
    每張 Plan、hotfix 單與版號單只屬於一類（前端、後端、DB）、只指定一位實作者，規則見 `elf-linear-superspec` 的 `references/orca-roles.md`「主線」。各條驗收只歸一張勾驗。
    拆分原則：盡可能減少相依性（Eddie 2026-12-28）；優先按模組（不同業務領域分開）；其次按依賴（前置任務獨立成一個 Plan）；拆完每份都要能獨立開發、測試、交付，太小不能獨立交付的就併入同角色的 Plan，當成其中一個 Task（打勾清單），不開子工作單。
    同一個 Spec 底下有兩張以上 Plan 時，MUST：(1) Spec 的驗收條件每一條結尾標明由哪張 Plan 勾（例 `（E-387）`），各 Plan 只勾自己的；(2) Spec 估點等於各 Plan 估點加總；(3) Plan 之間有先後就用 blocked by。這些 Plan 不寫規則 32 的「## 並行」（跨 Spec 才用）。
    為什麼：驗收條件不標 Plan，先完成的那張可能把別張的條件一起勾掉，或兩張都以為對方會勾；估點不加總，Spec 顯示的點數和底下的 Plan 對不上，看不出還剩多少；有先後卻不設 blocked by，其他 session 與巡檢看不出哪張要先做。
    **送審與派工**：同一個 Spec 底下的 Plan，MUST：
    - (1) 全部 Plan 都寫完（範圍、Task、檔案、驗證、相依／blocked by）才一起送審；只寫完一張、其他「晚點補」不算寫完。
    - (2) Spec 寫一行固定格式的 `疊加順序：E-701 → E-702 → E-703`；只列有相依的 Plan，每張 Plan 寫明順序上的上一家與下一家。
    - (3) 每一張都有「計畫已核准」留言與有效的核准憑證（`elf-linear-superspec` 步驟 3 第 9 項）後，規格審計才發核准卡給統籌（Dispatcher）。
    - (4) 統籌看四件：範圍有沒有超出 Spec、實作角色和相依順序有沒有寫明、會不會撞到進行中的單、有畫面時 Plan 開頭有沒有 Eddie 同意的原話與設計稿版本（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」）；都沒問題就依照計劃一開始把全部 Plan 派出去（留「已派工」），有問題就取消核准交規格草擬（`elf-linear-superspec` 的 `references/orca-handoff-spec.md`「統籌收到核准卡」）。派工後統籌照點數追進度，不轉交相依之間的通知。

    為什麼：一起審計畫，才能先確認切法與相依。實作後每張各自開 PR、各自審查，讓每次審查聚焦於該張差異。

    **疊加分支與直接通知**（Eddie 2026-12-28）：每張 Plan 各開一份草稿 PR。hotfix 依規則 25。
    - (1) 每張 Plan 用自己的分支、worktree 與狀態檔（規則 31、受控拆分 ⑦）。第一張用 `E-<Spec 編號>.yaml`，第二張起用 `E-<Plan 編號>.yaml`，不覆蓋前一張。沒有相依的依規則 31 由統籌（同機）或實作者（異機）建樹。
    - (2) 沒有相依的各張都從最新 `origin/dev` 開，PR 目標為 `dev`。有相依的等上一家開草稿 PR 的通知，由下一家的實作者從通知裡的完整 SHA 建樹：用 `orca worktree create … --branch '<本張分支>' --base-branch '<上游完整 SHA>'`；沒有 Orca 才用 `git worktree add <repo 外同層路徑> -b <本張分支> <上游完整 SHA>`。Plan 寫明要等上游合進 `dev` 的，照舊等合併，合併後由 Dispatcher 通知開工（「依序合併與發版」(2)）。疊加的草稿 PR 暫以上一家的分支為 base，只審本張差異。若上游已合入，先核實 `origin/dev` 已包含交付 SHA，再以 `dev` 為 base。
    - (3) 各張 Task 完成、勾選並在 Linear 留步驟 6 自測證據後，實作者推送分支、自己開本張的草稿 PR（描述只寫本張 Plan 編號，base 照 (2)），回填 PR 連結，追蹤草稿 PR 的自動 code review 修到通過（minor 也修；nginxWebUI 例外見 `elf-linear-superspec` 的 `references/step-5-code-review.md`「nginxWebUI 例外」）；確認 Plan 為「驗證中」，自動化未更新時手動補正（規則 10）。DB 的 Plan，資料庫守門員在開 PR 前自己在臨時資料庫跑過腳本並留證據（`elf-linear-superspec` 的 `references/step-6-verification.md`「DB 腳本」）。
    - (4) 有相依時，上一家開了草稿 PR 就把父 Spec、兩張 Plan、遠端分支、完整 SHA、PR 連結、步驟 6 證據、介面及遷移異動、剩餘工作**直接通知下一家**，不通知統籌。不等上游的試車、審查、CI、合併或發版。通知不授權合併。
    - (5) 接手者 MUST 核對核准憑證、上游遠端提交與新 worktree 的 HEAD，兩個提交都須等於交付 SHA。接續既有 worktree 時，確認上游 SHA 是本張 HEAD 的祖先並核對本張差異。缺提交、證據不全、基線不符、退修或其他必要前置未齊，暫停該相依鏈。Orca 的 `new-child` 只表示工作樹關係，`--deps` 和 `worker_done` 都不能代替驗證。
    - (6) **試車**：沒有相依的，自動審查通過後（nginxWebUI 照 (3) 的例外）交 Test driver 試那張 PR。有相依的，最後一家寫完、確認相依的各張都寫完後，把各張的 PR 與完整 SHA 一起交 Test driver，在最後一張 Plan 的分支上連整份 Spec 的驗收條件一起試；DB 的腳本在這次再跑一次。Plan 寫明要等上游合進 `dev` 的（(2)），上游單獨試車、審查、合併，下游在上游合併後照沒有相依單張試車（Eddie 2026-12-29）。報告逐條列出環境、指令、退出碼、通過與失敗數及證據，寫明受測 SHA。沒過或有 minor，退給寫那部分的原實作者（前端退前端、後端退後端、DB 退 DB；說不出是哪一張的交統籌），在原分支與原 PR 修好再交試車；退回同一張最多 5 次。通過後由 Test driver 勾要試車才驗得到的驗收條件（附試車報告連結），交 PR review。合併後不再另外驗收。
    - (7) 上游變動先暫停受影響的下游。PR review 將退修直接交回原實作者，minor 也退、在原單修。合併前的問題與 CI／PR 檢查問題由原實作者在所屬分支與原 PR 修正（必要 CI 失敗先由原實作者在原 PR 查：這個 PR 造成的才修，不是或查不出原因的交 Eddie 決定，沒全綠不合併；`elf-linear-superspec` 的 `references/step-5-code-review.md`「必要 CI 失敗」），commit 註明所屬 Plan 並在該單留言，不另開 Spec 或修正單。修好後更新原 PR、重新試車、重跑 CI，依 (4) 重新通知下游。依序同步下游，逐張重核差異、審查與 CI 後才恢復。保留他人修改，衝突或需改寫歷史時停下回報，不自行強推。
    - (8) 修法實質改動計畫時，在該 Plan 留「計畫已修改 vN」、撤回憑證。規格審計重新核准並 `create` 憑證後，實作者 `verify` 通過才繼續。

    為什麼（疊加）：分支名稱可以指向新提交。固定交付 SHA 才能確認下游接到的版本有相符的自測證據；上游之後再變，由 (7) 暫停並同步下游。

    **依序合併與發版**：
    - (1) PR review MUST 用全新會話及不同於所有實作模型的模型審查，試車通過後才審，兼查密碼外洩等安全問題（機密不寫在 PR，私下告訴 Eddie）；退回同一份 PR 最多 5 次，和試車的退回分開算。有相依的 PR 按疊加順序處理。直接上游合入 `dev` 後，核實遠端合併提交與交付 SHA，將下游 PR 的 base 改為 `dev`。MUST NOT 把下游合入上游分支，保留仍被引用的分支。改 base 的各張照舊吸收最新 `origin/dev`（實際疊加不受規則 11「`dev` 前進時」(2) 限制），確認差異只有預期變更，依新 base 與最新 head 重新審查並重跑必要 CI。審查通過、必要 CI 全過、沒有阻塞問題後，由 PR review 轉成正式 PR（不另做複審），轉正式後才觸發的 CI 也通過才出合併卡，請 Eddie 以 merge commit 合併至 `dev`（規則 37），AI 不自行合併。
    - (2) 每張合併後核實遠端提交，回填 Linear 證據，Plan 維持「驗證中」，Spec 維持「進行中」。同一個 Spec 全部 PR 都已合入後，由 PR review 通知 Release review 一次（附各張 PR 與合併提交）；還有別張沒合入就不通知。沒有 Spec 的 Plan 每張合入就各通知一次。只有別張單在等這張合進 `dev` 時（含 Plan 寫明要等它合進 `dev` 的下一家，有沒有 Spec 都一樣），才多通知 Dispatcher 一次，由 Dispatcher 叫在等的單開工（Eddie 2026-12-29）；同一份 Spec 內不等合併的相依不因此通知（條件見 `elf-linear-superspec` 的 `references/orca-handoff-pr.md`「別張單在等這次合併」）。
    - (3) Release review 確認必要 PR 全部合入、有試車報告與 PR review 結論，再核對 `release` 到候選提交的全部變更與檢查。沒有試車報告不出發版卡。夾帶其他未完成的 Spec 時整批暫緩。候選 SHA 在試車後又改變時，重新核對變更範圍與檢查，不重做試車。全部符合才出發版卡（一個 Spec 一張），由 Eddie 另行核准發版（規則 39）。
    - (4) 上線後由 Release review 核實部署或派發生效，補齊必要驗收證據，依規則 10 的三個條件核對各張合併提交，逐張手動改為「已完成」並留言證據。Spec 沒有自動關閉時手動設定並留言。

    為什麼（發版）：各張 PR 通過只證明各自的差異，合併後的候選提交還可能包含其他 Spec，必須核對整批內容與驗收結果。

    **計劃與實際不符（少見狀況）**：派工後發現計劃與實際不符，或做到一半要超過 5 個 Task，實作者停在安全點，直接交規格草擬（不經統籌），在單上留一行；只停這一張，其他張繼續，草稿 PR 留著。實作者與統籌不自行拆單。規格草擬修改計畫（要拆時照下面受控拆分），送規格審計再審，通過後重建憑證再繼續。中途要取消一張 Plan、或某張要退出時，停下問 Eddie。任一後續 Plan 已有 worktree、分支或 commit 而要插入、重排時，也停下請 Eddie 決定，MUST NOT 自行插入、重排或 rebase。
    為什麼（拆分）：後續分支已存在時，插入或重排只能重建分支、改寫已推送的歷史，屬於破壞性操作（規則 13）。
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
    工作單結構 MUST 最多兩層：`[Spec]` → `[Plan]`，一張 Spec 底下可以有多張 Plan（見上）；沒有 Spec 的 Plan 只有一層；**Plan 底下不開子工作單**，Task 一律是 Plan 描述裡的打勾清單。維持單一工作單的只有：單純維運（維運單）、緊急修正（hotfix 單）與版號單；hotfix 單與版號單會 commit 到 repo，標題 `[修正] 主題`、label `Spec+Plan`，格式見 `elf-linear-superspec` 的 `references/orca-hotfix-version-tickets.md`。明確的錯誤修正與小型改善不開小修正單，要 commit 的走 Spec＋Plan 或只寫 Plan（不到 8 個 Task）。
    Label：階段 `Spec`／`Plan`／`Spec+Plan` 單選（`Spec+Plan` 用在 hotfix 單與版號單）；「工作類型」群組單選一個（`新功能`／`改善`／`錯誤`／`維運`），加在 Spec（單一工作單就加在該單），Plan 不另加；`稽核` 可另外加。
    為什麼：AI 依 label 與層級判斷流程走到哪一步；Task 拆成子工作單後要讀十幾張單才知道進度，最容易接不上。
