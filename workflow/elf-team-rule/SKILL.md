---
name: elf-team-rule
description: |
  ELF EXPRESS 團隊 git 分支規範（貢獻型 fork／私有 fork／自有專案）與 Superpower 開發方式的 skill 載入、Plan 容量規則。
  當任務涉及在任何 repo 開分支、合併、同步上游、發佈 release、送 PR 給原作者、建立新 repo 或新 fork、補 BRANCHING.md、
  設定分支保護、核對 release 分支 CI/CD 為什麼沒過、檢查分支與來源（上游／dev／release／main）是否對齊、
  正式版出問題要緊急修正（hotfix）、使用者要求「直接改 release／main」、
  多個 AI 同時開發、PR 合進 `dev` 的合併方式、整理 commit、`.gitattributes`／行尾、
  建立／拆分一個 Task 很多的 Plan、發版後清理（刪分支、清理 worktree、release-cleanup）、
  或擔任／指派發版審計員時觸發。
metadata:
  version: 2.5.2
  owner: Elf Express
---

# ELF EXPRESS 團隊規範：git 分支（elf-team-rule）

> 這份 skill 是團隊分支規範。Linear 的
> [分支規範：三種 repo 類型](https://linear.app/elf-express/document/分支規範三種-repo-類型貢獻型-fork私有-fork自有專案-128bf6e5e1f9)
> 只描述過程，兩邊不一致時以 elf-team-rules 與 elf-team-tools 為準（Eddie 2026-12-28），並回報使用者。
>
> **新單一律開在 YouTrack**（Eddie 2026-12-31）：從需求到發版的 15 段標準流程在 `elf-superspec` 的 `references/standard-flow.md`，新單的開單、證據、勾選、「驗證中」與結案都記在同一個 YouTrack 專案。本檔寫「Linear」的地方，新單讀成那個 YouTrack 專案（實際狀態與權限照該專案的設定，未核實的照該檔「待確認」停下）；仍在 Linear 的舊單照原文做到結案。git 分支、合併、發版與清理的規則兩種單都一樣。
>
> 詳細流程在 `references/`：三種類型各一份（01–03）、release CI/CD 核對（04）、分支對齊檢查（05）、
> 同一個 Spec 的多張 Plan（06）、清理（07）、hotfix（08）、發版（09）。標「MUST 先完整讀」的規則，做那件事之前一定要讀該檔；
> `SKILL.md` 上只列最不能違反的幾條，不能代替該檔。
> `assets/` 是三種類型的 `BRANCHING.md` 範本。

## 1. 何時使用

- 任何 git 分支操作之前：開分支、合併、同步上游、快轉 `release` 或 `main`、刪分支
- 建立新 repo、新 fork、新私有 fork，或替既有 repo 補 `BRANCHING.md`
- 要對原作者送 PR（第 1 種）
- 要設定 GitHub 分支保護或 ruleset
- 發版（由誰執行見規則 39；版號與 tag 的做法見 `cicd/elf-cicd-versioning`；沒有產品版號的 repo 見規則 40）
- 「release 的 CI/CD 為什麼沒過」「發版後部署失敗」→ `references/04-release-ci-check.md`
- 「main 跟上游有沒有對齊」「release 是不是 dev 測過的版本」「pr 分支跟 dev 改的一不一樣」→ `references/05-alignment-check.md`
- 要建立或接手一個 Task 很多的 Plan
- 正式版出問題要緊急修正，或有人要求「直接改 release／main」→ 規則 25–27

## 2. 固定規則

**Skill 載入（Superpower 開發方式）**

1. 每一段開發或 git 任務開始時，MUST 先載入 superpowers 的 `using-superpowers`；接著依任務載入團隊流程入口：新需求、新功能、要開新工作單、續做 YouTrack 單與 OpenSpec 請求先載入 `elf-superspec`（新單照它的 `references/standard-flow.md`「新單入口」）；仍在 Linear 的 E-xx 續做、維運、發版、清理載入 `elf-linear-superspec`。
   沒有安裝這些 skill 的 AI，照 Linear『開發流程規範』與『流程總覽（給所有 AI）』操作；『開發流程規範』是 Linear 團隊文件「開發流程規範：SuperSpec（superpowers＋OpenSpec）× Linear」。
   為什麼：沒先載入 superpowers，就會直接動手寫，跳過設計與兩道驗證。
2. 之後 MUST 依任務再載入本 skill 與對應的領域 skill（例如 `elf-dotnet`、`elf-cicd-versioning`）。
3. MUST 在動手前確認必要的 skill 都已載入；不確定需要哪些時，先列出來給使用者看。

**判斷 repo 類型（第 0 步，每次都做）**

4. MUST 先讀 repo 根目錄的 `BRANCHING.md`，第一行會寫「本 repo 為【第 X 種】」。
5. 沒有 `BRANCHING.md` 時，用 `git remote -v`、`git branch -a` 推測類型，MUST 把推測告訴使用者、確認後才動手，並建議用 `assets/` 的範本補上 `BRANCHING.md`。
   為什麼：同一個指令在三種類型的意義不同。例如 `git merge --ff-only upstream/main`，在第 1 種是正確的同步，在第 2 種會跳過我們第 1 種的 `release`、直接吃進原作者未測的版本。
6. `BRANCHING.md` 與實際 remote 不一致時（例如寫第 2 種卻沒有 `upstream`），MUST 停下來回報，不自行判斷哪邊對。

**分支**

7. `main` 只用來同步：只快轉（`--ff-only`），MUST NOT 在上面提交，MUST NOT 當穩定版或部署來源。
8. `release` 是唯一的穩定版：給下游同步、給部署使用，MUST 只從測過的 `origin/dev` 快轉（緊急修正例外：從 `origin/hotfix/*` 快轉，見規則 25），MUST NOT 提交、MUST NOT force push。
   為什麼：第 2 種的 `main` 用 `--ff-only` 從第 1 種的 `release` 同步，`release` 一旦改寫歷史，所有下游同步都會失敗。
9. `dev` 是整合測試：只能經由開發分支的 PR 合併進來，MUST NOT 直接在 `dev` 上開發。例外只有一種：第 1、2 種的「`main` → `dev` 同步合併」，只含上游提交、沒有衝突時，AI 或維護者都可以直接推送（見規則 18）。hotfix 發佈後的「`release` → `dev` 合回」也經 PR（規則 26）。AI 角色推 `dev` 只有規則 18 這一種。
10. 開發分支命名 MUST 為 `<類型>/e-<編號>-<英文短名>`，例如 `feat/e-235-elf-team-rule`、`fix/e-88-upload-timeout`、`hotfix/e-250-login-crash`；沒有 Linear 單時才用 `<類型>/<英文短名>`。類型限 `feat`、`fix`、`docs`、`chore`、`test`、`hotfix`。短名用英文小寫加連字號。
    編號：有 `[Spec]`＋`[Plan]` 時用 **Plan 編號**；沒有 Spec／Plan 的單一工作單（例如緊急修正）用**該單編號**。本規則是團隊唯一的分支命名，Linear「開發流程規範」引用本規則，不另外定義。
    **工作單狀態**：
    - 有 `release` 分支（已導入 dev／release，第 1–3 種）的 repo：
      - 開草稿 PR、開 PR（轉正式）、PR 有審查活動、PR 合進 `dev`，Plan 都自動變成「驗證中」；Spec 維持「進行中」。
      - 「已完成」由發版審計員（規則 39 的「發版審查」機器人）在步驟 7（`elf-linear-superspec`）**手動設定**，只結這一版包含的單與發版卡「已上線未結單」一區列出的單（規則 39），三個條件都要滿足：① `release` 已快轉到含這些提交的 `origin/dev`（補結的單：該單每一個 PR 的合併提交都已在 `origin/release` 上、沒有還開著的 PR，見規則 39）；② 該提交的 check runs 全部通過（規則 28）；③ 有部署或派發步驟的 repo 已確認新版生效（例：elf-team-rules 已 `skillshare sync`，且規則 40 的 `vX.Y.Z` tag 已推送）。Plan 完成後 Spec 由父子自動化關閉。
    - hotfix：快轉到 `release`、不經 PR 合併，狀態手動設定：「進行中」由負責的 session 設定，只有「已完成」由發版審計員（規則 39）設定，用同樣三個條件（① 改為 `release` 已快轉到該 `origin/hotfix/*`）。
      規則 25 對 `release` 開的 draft PR 會讓單自動變成「驗證中」，這是正常的；`release` 快轉後 GitHub 會把它標成已合併，合進 `release` 的自動化設為不動，單維持「驗證中」。三個條件還沒全部滿足卻被改成「已完成」時，手動改回「驗證中」並留言原因。
      放棄發佈而關閉這個 draft PR 時，自動化不會改狀態，由負責的 session 手動把單改回「進行中」（繼續修）或依 Eddie 決定改「已取消」，並留言原因。
    - 沒有 `release` 分支（還沒導入 dev／release）的 repo：維持 Linear 預設規則「merge → 已完成」，合進主線即發版。
    - 狀態與上列不符時（例如 `dev` 合併後被自動關單）：AI 手動把 Plan 改回「驗證中」、Spec 改回「進行中」，留言觀察到的狀態變化與「實際尚未發版」。
    - **YouTrack 新單**：上列「工作單狀態」與 PR 自動化是 Linear 的設定，只適用仍在 Linear 的舊單。新單的階段一樣是 PR 合進 `dev` →「驗證中」、發版且三個條件都滿足 →「已完成」，但對應哪個 YouTrack 狀態、有沒有 PR 自動化、誰有權改，照該專案的實際設定；分支名稱裡的單號用 YouTrack 單號怎麼寫、Guard 認不認，都還沒核實（`elf-superspec` 的 `references/standard-flow.md`「待確認」）。核實前要建分支或改狀態時停下告訴 Eddie，不改用 Linear 單號、不猜。

    為什麼：Linear 的 PR 自動化靠分支名稱裡的 `e-<編號>` 對應工作單（合進 `release` 不動，其他分支合併是已完成；讀自 Linear 團隊設定頁，2026-12-16）；`release` 是快轉推送、沒有 PR，自動化不會觸發，所以「已完成」要手動設定。分支名稱 MUST NOT 含中文或全形符號，Linear 自動產生的 `gitBranchName` 常帶中文標題，不要直接用。
11. 開發分支 MUST 從 `origin/dev` 開出，最後一次完整自測前先在開發分支上 `git merge origin/dev` 一次並跑完測試，之後 `dev` 前進照下面「`dev` 前進時」。例外有兩種：`hotfix/` 從 `origin/release` 開出、hotfix 分支不對 `dev` 開 PR，發版後經 `merge/release-*` 的 PR 合回 `dev`（規則 25、26）；Plan 群組裡要用到上游程式的 Plan，從直接上游推送的完整 SHA 開出，草稿 PR 暫以上游分支為 base，上游合進 `dev` 後改以 `dev` 為 base 並重審才合併；沒有相依的照常從 `origin/dev` 開、可同時派（規則 17）。
    **`dev` 前進時**（Eddie 2026-12-25：「可以，有衝突才重跑」；Linear《分支規範》「`dev` 前進時」）：
    - (1) 最後一次完整自測前把最新的 `origin/dev` 合進來一次，在那個提交上跑整套測試；整套已在跑時 `dev` 才前進，讓它跑完。
    - (2) 通過後那個 SHA 就固定。之後 `dev` 前進 MUST NOT 當成合併或重跑的理由，改到同一批檔案也一樣；合併後的結果由 PR 的必要檢查驗（跑在 PR 最後一次更新時與 `dev` 的合併上），之後的 `dev` 在推送 `dev` 時重跑整套檢查，發版前那個提交的檢查要全過（規則 28）。
    - (3) 交試車前，實作者做一次不動分支的試合併：`git fetch origin` 後 `git merge-tree --write-tree HEAD origin/dev`（git 2.38 起；只有退出碼 0 算沒有衝突，1 是衝突，其他值是指令出錯，一律停下回報）。PR 開著時由 PR review 在轉正式前、出合併卡前各看一次 GitHub 上 PR 的衝突狀態（`gh pr view <PR> --json mergeable`：`CONFLICTING` 是衝突，`UNKNOWN` 稍後再查、不算通過），有衝突照一般退修交回原實作者；沒有人盯 `dev` 的每次前進。有衝突照規則 13 停下回報，之後合併、重跑整套，新的 SHA 照規則 17 重新試車、重新審查。
    - (4) 照舊：SHA 變了就重新試車、重新審查；PR 的必要檢查要通過；實際疊加的 Plan 照規則 17；Eddie 或統籌在單上留的 `順序：` 要求的合併照做。
    - (5) PR 沒有在合併結果上跑測試的必要檢查（`dev` 沒設必要檢查，或必要檢查不跑測試）的 repo，(2) 沒有把關：照舊合進最新 `dev` 再測。
    為什麼：2026-12-25 E-746 每次 `dev` 前進就合併並重跑約 1 小時的整套，5 小時後還沒交到試車；規格審計得逐張裁決（E-746、E-633）。
12. 第 1 種送原作者的 PR MUST 用 `pr/<英文短名>`，從 `main` 開出，只放 cherry-pick 的提交，一個分支一個主題。

**一定要停下來回報**

13. 遇到以下任何一種，MUST 停止操作、說明現況、等使用者決定：
    - `git merge --ff-only` 失敗（`main` 或 `release` 被直接提交過，或上游改寫了歷史）
    - 任何合併、cherry-pick、rebase 出現衝突
    - 需要 `--force`、`--force-with-lease`、`reset --hard`、刪除遠端分支（規則 19 的清理實作者，以及 `pr/`、`merge/conflict-*`、`merge/release-*` 的清理除外）等破壞性操作
    - 工作目錄有未提交的變更，而接下來的操作會切換分支
    - 無法確定 repo 類型，或 `BRANCHING.md` 與 remote 設定不一致
    - 使用者的要求違反本規範（例如「直接推到 main」）：說明違反哪一條，請使用者確認是否例外（規則 19 的清理關卡、規則 39 的「允許發版」與發版角色除外，不能以例外放行）
    - `git push` 被拒（non-fast-forward）：MUST NOT 改用 `pull --rebase`、`reset` 或 force push 讓它過
    - `git push` 被 GitHub 推送保護（偵測到疑似密碼或密鑰）擋下：各角色 MUST NOT 自行略過保護或 force push；查證為誤判時只由 Eddie 本人在 GitHub 放行，照 `elf-superspec` 的 `references/standard-flow.md`「密碼與測試密鑰」第 5 項
    - 在本規範沒有指示的 detached HEAD 上準備提交（規則 26 的替代做法本身會 `git switch --detach origin/dev`，所以只擋本規範沒有指示的情況，不把 detached HEAD 整個列為停止條件）
    本條的停止條件優先於 `elf-linear-superspec` 的裁決制：裁決制只處理計畫與實際不符，上列情況一律照本條停下。
14. 回報 MUST 包含：目前分支、執行的指令、錯誤訊息原文、判斷的原因、可選的處理方式。
15. 對外的動作（對原作者開 PR、留言、推送到別人的 repo）MUST 先取得使用者明確同意。

**Plan 容量（Plan & Task Capacity）**

16. 單一 Plan 的 Task 數分兩級（Eddie 2026-12-25：「Task 10基本上都失敗，模型撐不住」，之後再改：「1萬個字，那task任務數改成task5 以上就拆plan 所以一個plan分給前端 可能因為task數量超過五個 變成2個plan，linear上面應該可以見子任務」）：
    - **3–5 個**：建議範圍，最多 5 個。
    - 一件工作估計 **8 個 Task 以上**才寫 Spec，不到 8 個只寫 Plan、每張各自驗收（Eddie 2026-12-28）；寫了 Spec 的照舊依每張最多 5 個拆成多張 Plan。
    - **超過 5 個**（第 6 個起）：MUST 拆：停止新增 Task；有 Spec 時在同一個 Spec 底下增加 Plan 子 issue（規則 17），沒有 Spec（不到 8 個 Task）時，拆成幾張各自驗收的 Plan，不補開 Spec：每張寫自己的驗收條件，相依寫在每張 Plan（順序上的上一家與下一家），用 blocked by 標出（Eddie 2026-12-28 流程圖：「不是，只寫計劃，兩張計劃各自獨立驗收」）；拆出來的 Plan 實作角色可以相同，例：前端有 7 個 Task 就開兩張 Plan，都寫 `實作角色：Frontend implementer`，有先後用 blocked by 標明。實作途中要加到超過 5 個也一樣，實作者直接交規格草擬改計畫（`elf-linear-superspec` 的 `references/step-4-execution.md`「計劃與實際不符」）。已核准或已開工的 Plan 不回頭拆。hotfix 單與版號單用同一個數字：超過 5 個 Task 就不開 hotfix 單或版號單，改走標準流程（Eddie 2026-12-25：「hotfix 也一起改成 5 個 Task」；版號單跟著用 5 是我們為了只留一個數字而定的；Linear《流程總覽》「先判斷走哪條路」第 4 列）。

    不到 5 個時，仍可能因估點、類別（前端、後端、DB，`elf-linear-superspec` 的 `references/orca-roles.md`「主線」）或獨立交付的邊界而拆；不是「超過 5 個才准拆」。預估總工時是否超過團隊標準容量，依 Plan 的估點分三級：
    - 估點 **13 以上**：MUST 拆單。
    - 估點 **8**：可以不拆，但 MUST 在 Plan 留言說明不拆的理由。
    - 估點 **5 以下**：照常進行。

    Spec 描述最多 15,000 字、Plan 最多 10,000 字，超過就精簡或拆單，細節見 `elf-linear-superspec` 的 `references/step-1-brainstorming.md` 第 6 項「字數上限」。

    本規則約束的是**單一 Plan**，不是 Spec 的總估點：Spec 可以是 13 點，底下由 5 點與 8 點兩張 Plan 組成（規則 17）。

    為什麼：Task 太多時上下文切換成本高、審查與測試會塞車，整個 Plan 的進度一起被拖慢。
    為什麼（兩種門檻都要看）：Task 數是計畫的切法，估點是工作量，兩者不能互相取代。依 2026-10-17 查到的 Linear 狀態歷程，E-240（13 點）審查後退回重改、E-122（8 點）在已完成與進行中之間來回 3 次，E-237、E-239 都估 8 點卻只花 27 分鐘～2 小時，E-307 照 5 個 Task 切、約 1 小時完成沒有退回。
17. 主線正式 Plan 要試車、開 PR、交接、合併或發版，同一個 Spec 底下有兩張以上 Plan、要拆 Plan、要另開 Spec，或要決定工作單層級與 label 時，**MUST 先完整讀 `references/06-plan-groups.md`**。不讀也不能違反的：
    - 一個 Spec 一張 Plan 不是預設：Plan 照類別與每張最多 5 個 Task 切，盡可能減少相依性；有 Spec 時工作量大要拆，MUST 在**同一個 Spec 底下增加 Plan**，不另開 Spec、不重談規格；沒有 Spec（不到 8 個 Task）時，拆成幾張各自驗收的 Plan，不補開 Spec：每張寫自己的驗收條件，相依寫在每張 Plan（順序上的上一家與下一家），用 blocked by 標出（Eddie 2026-12-28 流程圖：「不是，只寫計劃，兩張計劃各自獨立驗收」）。另一個獨立需求或 Spec「不做的事」才另開一組。
    - 同一個 Spec 的 Plan 全部寫完才一起送審；全部核准、憑證建好後，規格審計發核准卡給統籌，統籌通過才一開始就全部派工。
    - 每張都由實作者自己跑測試、開草稿 PR、修到自動 code review 通過（minor 也修；nginxWebUI 例外見 `elf-linear-superspec` 的 `references/step-5-code-review.md`「nginxWebUI 例外」）。沒有相依：交 Test driver 試那張 PR。有相依：開了草稿 PR 就把完整 SHA 通知順序上的下一家（不通知統籌），下一家依規則 31 從那個 SHA 建樹開工，PR 暫對上一家的分支；最後一家寫完才連同所有相依的一起交 Test driver，在最後一張 Plan 的分支上連整份 Spec 試（Eddie 2026-12-28）；Plan 寫明要等上游合進 `dev` 的，上游單獨試車、審查、合併，下游在上游合併後照沒有相依單張試車（Eddie 2026-12-29）；上游合併後由 PR review 確認並通知 Dispatcher，Dispatcher 叫下游開工（Eddie 2026-12-29）。上游變動先停下游，逐張同步重驗。
    - 試車沒過或有 minor，退給寫的那一位（前端退前端、後端退後端、DB 退 DB）；試車通過才交 PR review，PR review 兼查密碼外洩等安全問題，有問題退寫的那一位；兩邊的退回各自最多 5 次。通過、必要 CI 全過後由 PR review 轉成正式 PR、出合併卡，不另做複審；有相依的上游合入後改以 `dev` 為 base，重核差異並重跑 CI，Eddie 依順序逐張合併。同一個 Spec 全部合入後 PR review 通知 Release review 一次（沒有 Spec 的 Plan 各一次），合併後不再整組試車；發版另由 Eddie 在發版卡選「發版」。
    - 派工後計劃與實際不符或要超過 5 個 Task（少見）：實作者停在安全點，直接交規格草擬，只停這一張；規格審計再審、重建憑證後繼續。取消或退出一張 Plan 先問 Eddie。
    - 最多兩層（Spec → Plan），Plan 底下不開子工作單。
    - **YouTrack 新單**照 `elf-superspec` 的 `references/standard-flow.md` 第三至十二段（Eddie 2026-12-31 流程圖）；與上面幾項不同處，新單以該檔為準：有下游相依時開草稿 PR 就通知統籌與下一家（附分支、PR、提交版本），同時自己跑 runner 測試，之後一樣追草稿 PR 的 Code Review；能獨立驗收的由試車員個別試車，需要整合驗收的等相依計劃都寫完、自測、CI、Code Review 全過再整合試車；有上游的 PR 在 PR 審查轉正式後等上游合併，合併後同步最新 `dev`、重新確認測試與 CI 仍符合原驗收結果才出合併卡。仍在 Linear 的舊單照上面幾項與 `references/06-plan-groups.md`。

**衝突處理與分支清理**

18. 第 1、2 種的 `main` → `dev` 同步合併，合併內容只含上游提交（`main` 帶進來的）且沒有衝突時，AI 或維護者都可以直接 `git push origin dev`；有衝突、或合併含上游提交以外的內容時 MUST 先回報，使用者同意後改在 `merge/conflict-<YYYYMMDD>` 分支處理（同一天已有就加 `-2`），經 PR 合回 `dev`；這個 PR MUST 用「Create a merge commit」合併，MUST NOT squash 或 rebase。
    為什麼（merge commit）：squash 或 rebase 會產生新提交，`main`（或 hotfix 的 `release`）就不再是 `dev` 的祖先，下次同步又衝突、下次發佈無法快轉。
    為什麼（不經 PR、AI 可推）：同步合併只搬上游已經審過的提交，沒有衝突就沒有需要人判斷的內容，強制走 PR 只是多一道手續；有衝突時才需要留下可審查的紀錄，所以仍走 PR。每日同步上游不能卡在等人。
19. 清理（刪開發分支、worktree、遠端分支）前，或有人要求「清一清」「刪掉」時，**MUST 先完整讀 `references/07-cleanup.md`**。不讀也不能違反的：
    - MUST 等發版完成、群組每一張 Plan 與 Spec 已完成、發版證據已留言（單一工作單：該單已完成、證據已留在該單）；合進 `dev` 不是清理的時點。
    - 只由維運（`Ops`）機器人在 Eddie 要它清時執行（維運的 `elf-ops.cjs` 自動清理只涵蓋測試容器、資料卷與沙箱，不算清理 worktree 與分支的授權）；實作者、發版審計員與其他 session MUST NOT 清理本單的開發分支與 worktree。
    - 只用 `release-cleanup`，在主 worktree 執行，先 `--dry-run`、看過實跑清單再自己輸入 `yes`，MUST NOT 預先管線輸入、用 force 或手工刪除。顯式選用的 `--only-worktree <路徑>`（PowerShell `-OnlyWorktree <路徑>`，elf-team-tools v0.4.74 以上）只移除指定且通過規則 19 的本機 worktree，本機與遠端分支、其他主機的工作區都保留，上面的關卡全部沿用；確認後工具重算清單，變了就停止。不加時行為不變。
    - 這些關卡不適用規則 13 的「請使用者確認是否例外」：使用者要求跳過也 MUST NOT 照做。
    - 已取消的 Plan：AI MUST NOT 刪除，也 MUST NOT 給出刪除指令，由 Eddie 自己刪。沒有 `release` 的 repo 一律不清理，使用者說「刪吧」不算授權。
    - `pr/` 在原作者合併或拒絕後、`merge/conflict-*` 與 `merge/release-*` 合回 `dev` 後，連同 worktree 由負責的 session 刪除。
    - Orca 的自動清理 MUST 對團隊 repo 關閉（專案設定的「工作區清理」選「關閉」，MUST NOT「使用全域」）。建好 worktree 後、派工或開工前檢查：`orca workspace cleanup preview --json` 裡這個 repo 的每一列都要是 `keep`，而且 `cause` 是 `project-off`、`rules-off` 或 `not-removable`；`bot-work-active`、`recently-active` 這類保留只是延後刪除，不算。不符合或無法檢查時 MUST 停下告訴 Eddie，MUST NOT 派工或開工；已建好的 worktree 保留不刪，Eddie 設好後再檢查一次。為什麼：Orca 的清理規則不讀 Linear、不看發版，會刪掉已合併、還沒發版的單的 worktree 和本機分支。

**分支保護**

20. `main`、`release` MUST 設定：禁止 force push、禁止刪除、只允許維護者 push。MUST NOT 設定「必須經過 PR」。
    為什麼：這兩條分支是在本機 `merge --ff-only` 後直接 push 更新的；GitHub 的 PR 合併都會產生新提交，無法快轉，設了「必須 PR」之後同步與發佈就推不上去。
21. `dev` MUST 設定：禁止 force push、禁止刪除；開發分支與規則 26 的 hotfix 合回一律經 PR，維護者帳號保留直接 push 權限給規則 18 的同步合併（AI 或維護者執行）。`dev` 設了 required status checks（elf-cicd-review 規則 17）時，規則 18 的同步合併要維護者列在 bypass 名單才推得上去：本機做出的合併提交沒有任何 check（2026-10-13 沙盒實測：required status checks 對直接推送也生效，admin 列入 bypass 後才推得上去；E-244）。repo 設了屬性 `has_ci=true`（組織 `elf-require-ci` 只套用在這種 repo）或自己的必要檢查，又沒有 bypass 名單時，規則 18 的推送會被擋；2026-12-24 查，`has_ci=true` 的 repo 都是第 3 種，遇到第 1、2 種 repo 這樣設時停下問 Eddie（待確認 2）。

**核對 CI/CD 與對齊**

22. 判斷某個分支的 CI/CD 狀態，MUST 以該分支**目前指向的提交**上的 check runs 為準（`gh api "repos/<owner>/<repo>/commits/<branch>/check-runs?filter=all"`），MUST NOT 只看 `gh run list -b <branch>`。
    為什麼：`release` 是快轉過來的，它的提交是在 `dev` 上被 CI 跑過的，run 記在 `dev` 名下；CI 不在 push `release` 時跑（elf-cicd-frontend 規則 23），`gh run list -b release` 會回「沒有任何 run」，失敗的 check run 卻照樣掛在提交上。完整步驟見 `references/04-release-ci-check.md`。
23. MUST NOT 用推測取代查證：失敗原因以 check run 的 annotations 或 log 原文為準，查不到就回報「查不到」，不要寫成結論。
24. 快轉 `release` 或 `main` 前，MUST 依 `references/05-alignment-check.md` 確認來源與目標的關係，並用 `git log --oneline <目標>..<來源>` 列出會帶進去的提交給使用者看過。發版時列出的內容放在規則 39 的發版選項卡上；發版審計員固定是「發版審查」機器人，不用每次確認是誰。

**hotfix 與發佈前 CI**

25. 符合 Linear《流程總覽》「先判斷走哪條路」第 4 列時 MUST 走 hotfix（第 1、2、3 種皆同），**MUST 先完整讀 `references/08-hotfix.md`**（規則 25、26）。不讀也不能違反的：
    - 從 `origin/release` 開 `hotfix/e-<編號>-<英文短名>`；先開單、由規格審計審過才修，由主線角色處理（`references/08-hotfix.md`）。新單照 `elf-superspec` 的 `references/standard-flow.md`「新單入口」開在 YouTrack；替仍在 Linear 的舊單開的 hotfix 單也是新單，MUST NOT 新增 Linear 單，該專案尚未配置 YouTrack 時停下請示 Eddie（該檔「工作單系統」第 7 項）。
    - 每個 hotfix 都對 `release` 開 draft PR，只供 PR 審查與 CI；先交試車員（`Test driver`）試車，通過後才送 PR 審查（elf-team-rules 與 elf-team-tools 例外：由統籌在 draft PR 上審核，不送試車員與 PR 審查，見 `references/08-hotfix.md`；自動審查在草稿時就跑，統籌審過、等 `review` 通過才快轉）；任何人 MUST NOT 用 GitHub 合併它，`release` 只用快轉更新。
    - 該提交 MUST 有 CI 結果；發佈照規則 28、39。
    - PR 審查不可用時，停下來告訴 Eddie；沒有回應時和其他交接一樣先交統籌；兩種都不自審、不派人代審、不當成通過；快轉失敗依規則 13 停下回報。
26. hotfix 發佈後 MUST 立刻經 PR 把 `release` 合回 `dev`（做法在 `references/08-hotfix.md`）：發版審計員在「允許發版」後從 `origin/release` 開 `merge/release-<YYYYMMDD>`、對 `dev` 開 PR，MUST NOT 拿 `release` 本身當 head；這個 PR 不再經 PR 審查，必要檢查全部通過後由 Eddie 用 merge commit 合併（elf-team-rules 與 elf-team-tools 照舊要 `review` 通過、由統籌合併）；PR 有衝突就依規則 13 停下回報。
27. MUST NOT 在 `release`、`main` 上直接修改或提交，即使是緊急修正。使用者要求「直接改 release」時，依規則 13 說明違反規則 8、27，並引導改走規則 25。
28. 快轉 `release`（來源是 `origin/dev` 或 `origin/hotfix/*`）前，MUST 查要發佈那個提交的 check runs，**每個 check 只看最新一次結果**（`check-runs?filter=latest&per_page=100`；規則 22 的 `filter=all` 只用在排查），步驟見 `references/04-release-ci-check.md` 第 0 節：
    - **全部通過**：每個 check run 的 status 為 `completed`，conclusion 為 `success`、`neutral` 或 `skipped` → 列出提交與結果，使用者同意（及 Eddie 在發版選項卡選「發版」、發版審查記下「允許發版」，規則 39）後快轉。
    - **有失敗或執行中**：任何 conclusion 為 `failure`、`cancelled`、`timed_out`、`action_required`、`stale`，或 status 不是 `completed` → MUST NOT 發佈；失敗原因依規則 23 讀原文。`stale` 沒有可讀的 log，告訴使用者後重跑該 check（`gh run rerun`），再重新判斷。
    - **完全沒有 check runs**，先分兩種情況：
      - repo 有 `.github/workflows/`，但這個提交沒有觸發（例如 CI 沒有 `hotfix/**` 觸發，或規則 25 的 draft PR 還沒開）→ 先補上觸發方式、等 CI 跑完再判斷，MUST NOT 回報成「專案沒有 CI」；補了仍不觸發，依規則 25 當成 CI 不合規處理。
      - repo 沒有任何 workflow（專案沒有 CI）→ MUST 停下，回報「發佈內容未經自動測試」，使用者**明確同意這次例外**（Eddie 在發版選項卡選「例外發版 vX.Y.Z（內容未經自動測試）」、發版審查記下「允許發版」，規則 39）才快轉，並建議依 `elf-cicd-*` 補上 CI；要不要開單由 Eddie 在規格草擬的選項卡決定（`elf-superspec` 的 `references/standard-flow.md`「新單入口」），AI 不自己開單。
29. 發現 CI 不合規（以 `elf-cicd-*` 目前的規定為準，例如 push 觸發缺 `dev`、`hotfix/**`，`ci.yml` 裡有發版 job，或沒有彙總 job `ci`）時，MUST 回報並建議用 `chore/` 分支修正；MUST NOT 自行修改 CI 設定，也 MUST NOT 因此跳過規則 28 的檢查。

**本機防護（git-guard）**

30. 每台電腦 MUST 安裝 git-guard（`~/.local/share/elf-team-tools/scripts/git-guard/install.sh`，elf-team-tools v0.4.0 以上；沒有這份安裝用 clone 或版本不符時，暫用 elf-team-rules 的 `scripts/git-guard/install.sh`，版本怎麼判斷見 §3「每次操作前」），每次操作前用 `install.sh --check .` 確認（§3）。git-guard 擋下推送時，MUST 照訊息改正做法；MUST NOT 用 `--no-verify`、改 `core.hooksPath`、刪除或修改 hook 等方式繞過。放行值 `ELF_ALLOW=<SHA 前 8 碼以上>` 只能在使用者對**那一個提交**明確同意例外後使用（例如專案沒有 CI，規則 28），回報時 MUST 寫明用了放行值與原因。
    為什麼：規則寫在文件裡擋不住 AI 判斷錯誤；git-guard 在推送當下檢查 `release`、`main`、`dev` 的來源與形狀，GitHub 組織 ruleset（`elf-protect-branches`、`elf-require-ci`）再擋沒測過的內容。繞過它就等於沒有防護。
    - husky repo 執行 `pnpm install` 後，husky 會把 `core.hooksPath` 改回 `.husky/_`，git-guard 隨之失效；`--check .` 會報出來，經使用者同意後重跑 `install.sh --repo .`。
    - Git LFS 的 hook 由 git-guard 代為執行，不需要（也不要）`git lfs install --force`。Python 的 `pre-commit install` 遇到全機 `core.hooksPath` 會拒絕安裝，做法見 `~/.local/share/elf-team-tools/scripts/git-guard/README.md`（沒有那份 clone 或版本低於 v0.4.0 時看 elf-team-rules 的 `scripts/git-guard/README.md`）。

**多 AI 並行**

31. 一個 session 對應一個 worktree、一條分支、一張 Plan；兩個 session MUST NOT 用同一條分支。Plan 的分支與 worktree 由「統籌」機器人在 Plan 取得「計畫已核准」、通過核准卡、憑證 `verify` 通過後建立並派工（Linear《流程步驟 2》）；同一個 Spec 有相依的下一家，等上一家開草稿 PR 的通知後，由下一家的實作者自己從通知裡的完整 SHA 建（核對遠端與新樹 HEAD 都等於那個 SHA）；統籌不在實作者同一台電腦時，由實作者先在自己那台只驗並回報，派工後自己建（統籌不在 `orca bot list` 時先請文件維護出卡建立）。hotfix 單與版號單也由統籌在審計核准後派工、照這條建樹，一次一張；派工前照難度套固定的寫／審模型，只有模型相同、不能用或 Eddie 只指定一半時才出派工模型卡給 Eddie 選（`elf-linear-superspec` 的 `references/orca-dispatch-model.md`、`references/orca-hotfix-version-tickets.md`「派工與開工」）。不再新開小修正單。
    建立方式：有 Orca 的電腦 MUST 用 `orca worktree create` 並以 `--branch` 指定規則 10 的分支名稱。worktree 的位置由 Orca 的專案設定「工作樹位置」決定，本規範不指定路徑（團隊專案設 `.orca/worktrees`，用「ELF 機器人範本」面板的「檢查設定」或 `orca project setups` 核對；要用路徑時看指令回傳的 `worktree.path` 或 `git worktree list`，不自己拼）。MUST NOT 在 Orca 的 Linear 任務列表按 Use 或在 Orca 介面手動新增，那樣建出的分支名稱不符合規則 10。沒有 Orca 的電腦用 `git worktree add` 建在 repo 外同層。完整參數見 `elf-linear-superspec` 的 `references/step-2-worktree.md` 第 4 項。session 開始前 MUST 確認工作目錄就是這張 Plan 的 worktree（`git worktree list` 列得出來、不是主工作樹、分支名稱符合規則 10；規則 19 的清理實作者例外，在主 worktree 執行）；MUST NOT 在 Orca 自動建立的 `.ocrca/…` 目錄裡做事。
    為什麼（確認工作目錄）：E-302 停在 Orca 建的中文分支目錄，後來另開 worktree，舊的那個因為正是當下的工作目錄而刪不掉。為什麼（不指定路徑）：每個人的 Orca 設定不同，規則寫死路徑，設定一改就要跟著改規則與腳本。為什麼（用 `orca worktree create`）：worktree 放在兩種地方時，要找、要清都得看兩個地方，完整理由見 `elf-linear-superspec` 的 `references/step-2-worktree.md` 第 4 項。
    本條的 worktree 要求從 `elf-linear-superspec` 步驟 2 起適用：Spec 討論（步驟 1）與寫計畫（步驟 3）階段還沒有 worktree，MUST 在主目錄唯讀探索，MUST NOT 為了符合本條提前建 worktree 或分支，因為 worktree、分支與狀態檔要等 Plan 取得「計畫已核准」之後才建。
    **接回既有分支**：Plan 已核准並指定沿用某條既有分支（本機有，或只有遠端有），而那條分支沒有工作樹時，由統籌接回，其他前提照舊；只是不從最新的 `origin/dev` 開，仍 MUST 用 `orca worktree create`。(1) 接回前確認：憑證 `verify` 通過；分支最新提交等於 Plan 指定的完整 SHA；`git worktree list` 與 `orca worktree list` 都沒有佔用；Orca 自動清理已關閉；只有遠端有、本機沒有同名分支時（Eddie 2026-12-25，統籌的 item 1258），先 `git fetch origin`，核對 `origin/<分支>` 等於該完整 SHA，再 `git branch --track <分支> origin/<分支>` 建同名本機分支，核對它也停在同一個 SHA，Plan 沒寫完整 SHA 時照不符處理。(2) 用 `orca worktree create`，`--branch` 填原分支，`--base-branch` 填該完整 SHA，並連上原 Plan；setup 照該 Plan「測試環境」的限制，不准在宿主機跑就跳過。(3) 接回後確認：分支名稱與 SHA 都和原本相同、連到原 Plan、`git status` 乾淨、狀態檔對得到原 Plan，實作者再跑一次 `verify`。(4) 任一項不符就停下回報，不改用別的指令、不重試、不自己刪多出來的分支或工作樹，也不改寫原分支歷史、不推送。指令與實測見 `elf-linear-superspec` 的 `references/step-2-worktree.md` 第 4 項「接回既有分支」。前後都要核對，因為給錯 `--base-branch`、分支已被掛上或只有遠端有這條分支時，Orca 仍回報成功，卻另開一條加數字後綴的新分支（Orca 1.4.321 在本機 macOS 實測；之後的版本可能改，遠端主機與 Windows 未測）。所以只有遠端有時先建同名本機分支：2026-12-25 統籌在本機 macOS 用 E-633 做過一次，分支名稱、SHA、連單與 `git status` 都正確，Orca 沒有另開加後綴的分支；遠端主機未測。
32. 會改到同一批檔案的單 MUST 用 blocked by 排序（例：E-308 blocked by E-307）。
    **並行標註**：同一專案有兩組以上未完成的單時（同巡檢 W6 的範圍），Spec 定案前 MUST 在「## 並行」寫一行，格式固定（巡檢 W6 逐字比對，與 Spec 模板的欄位文字完全一致）：
    - `並行：可（與 E-xxx）`（多張用 `、` 分隔，例 `並行：可（與 E-308、E-315）`）
    - `並行：不可（blocked by E-xxx）`：本單被別張擋住
    - `並行：不可（blocks E-xxx）`：本單擋住別張
    - 兩種關係都有時寫同一行：`並行：不可（blocked by E-xxx；blocks E-yyy）`
    - `並行：不可（交錯 E-xxx）`：兩張單互等對方某階段，blocked by 無法雙向。下一行寫 `順序：`，用 `→` 依時間列各階段，例 `順序：E-346 工具 PR 合進 dev → E-365 開工到發版 → E-346 打 v1.0.0 tag`；Linear 上只設最先發生的關係（例：E-365 blocked by E-346），再下一行寫 `理由：`。
    - 括號裡寫關係另一端、Linear 上實際設定關係的那張單；關係設在 Plan 上就寫 Plan 號，不換成 Spec 號。例：E-317 寫 `並行：不可（blocks E-338）`（Linear 上的關係是 E-338 blocked by E-318，E-318 是 E-317 的 Plan）。
    - 下一行 `理由：` 一句寫可否並行的原因，不列檔案；共改檔案寫在 Plan「檔案結構」的 `與其他單共改：`，據此發現 `並行：` 或 blocked by 錯屬改規格，清單錯屬改計畫。

    為什麼：沒標 blocked by 不等於確認可並行，可能只是沒人查。
    為什麼（blocks、交錯）：只有 `blocked by` 時，擋住別張的關係只能塞進「理由：」，巡檢 W6 與其他 session 看不到；兩張互等時 blocked by 只能單向，只寫在留言就進不了「## 並行」（E-315、E-318、E-346、E-365）。
33. 只改自己負責的單；對別張單 MUST 只用留言，由負責那張單的 session 更新描述。
    為什麼：Linear 描述是後寫的覆蓋先寫的，兩邊同時修改時，一邊的內容會悄悄消失。
34. 會改動共用本機狀態的操作（skillshare 設定與 `skillshare sync`、全域 git 設定、Credential Manager）執行前，MUST 確認沒有其他 session 依賴它，並在相關的單留言告知。
    為什麼：一個 session 改了共用狀態，另一個 session 就拿不同的基準在比對（E-303 跑 sync 時，E-302 正在比對 audit 數字）。
35. 刪除或移動共用路徑前，MUST 在相關的單上確認沒有人在用。
    為什麼：別人還在讀的路徑會在他手下消失（E-303 刪了舊 clone，稍早的稽核正在讀那份）。
    - 規則 34、35 的「確認有沒有人在用」：查同一專案裡狀態為「進行中」或「驗證中」的 Plan，有就在那張單留言；判斷不了就問使用者。
36. session 收尾時 MUST 清理自己建立的暫存檔（匯出檔、log、暫存目錄；不含 `.superpowers/sdd/` 工作區，它隨 worktree 由 `release-cleanup` 移除，session 不自己刪），發版完成前 MUST NOT 移除本單的開發分支與它的 worktree（`pr/`、`merge/conflict-*`、`merge/release-*` 依規則 19「其他分支」處理）。本單的 worktree、分支與 Orca 自動建立、沒用到的 `.ocrca/…` 目錄，MUST 列在收尾留言（路徑、分支、最後一個提交），留到發版完成後依規則 19 清理。superpowers 工作區（`.superpowers/sdd/E-<Plan 編號>-plan/`）在 `release-cleanup` 移除 worktree 時一起刪掉，所以 MUST 先在 Plan 留言「Rulings I made」總表（`elf-linear-superspec` 步驟 5-1）；實作者在收尾留言時留下，清理實作者執行前確認 Plan 上已有，沒有就停下回報。
    為什麼（列出 `.ocrca/…`）：E-302、E-310 都留下了這種目錄。
    為什麼（Rulings I made）：ledger 不進版控，工作區一刪就沒了；總表是使用者與稽核一次看完所有裁決的地方。
    為什麼（不自己移除 worktree 與分支）：session 收尾時通常還沒發版，這時刪掉，發版出問題就沒有現場可查。移除留到發版完成後，由清理實作者（維運（`Ops`）機器人）依規則 19 清理。

**合併方式**

37. 開發分支的 PR 合進 `dev` MUST 用「Create a merge commit」，MUST NOT squash 或 rebase。
    為什麼：
    1. 可以追溯：每個 Task 是一個帶 Plan 編號的 commit（例 `fix(E-307): …`）；merge commit 保留這些 commit，稽核對得到 Plan 的勾選紀錄、各 Task 的完成留言與「Rulings I made」總表，squash 會把這條線切斷。
    2. 與規則 18 一致：全團隊只有一種合併方式，AI 不用每次判斷。
    3. 不用 rebase：rebase 產生新 SHA，PR 上審查過、CI 跑過的提交就不是實際進 `dev` 的那一批。
    - 衍生要求：每個 commit 都會保留，提交要有意義，不留 `wip`、`fix typo` 這類零碎提交。**合併前在自己分支上整理 commit 是允許的**（做法見規則 38）；禁止的是**合併時** squash 或 rebase。
38. 整理 commit 分三個時間點：

    | 時間點 | 做法 |
    | -- | -- |
    | 第一次推送之前 | 可以整理：`git commit --fixup <SHA>`，再 `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$(git merge-base HEAD origin/dev)"`，**在 Git Bash 執行**（`變數=值 指令` 的寫法在 PowerShell 不成立；AI 環境不支援互動式 rebase）。整理 fixup 不換基準點，所以整理完 `git diff <整理前的 HEAD> HEAD` 輸出 MUST 為空。要跟上新的 `dev`（`git rebase origin/dev`）是另一個獨立步驟，也只能在第一次推送前做；做完不套用「diff 為空」的檢查，改成重跑該 Task 的測試與 repo 的驗證（例：`elf-team-rules/scripts/validate.sh`）。推送後要跟上 `dev`，依規則 11 用 `git merge origin/dev`。 |
    | 已推送、還沒開 PR | 依規則 13 停下來問使用者；同意後才可對**自己的開發分支** `git push --force-with-lease` |
    | 已開 PR | MUST NOT 改寫歷史，一律新增 commit 修正（例 `fix(E-xx): address review — …`），因為 PR 上的審查留言與 check runs 綁在當時的 SHA。這種 commit 不算零碎提交 |

    - 用 superpowers 執行的 Plan：Task 完成留言（含 `commits <a>..<b>`）之後，不再整理該 Task 的 commit，因為留言與 ledger 綁在當時的 SHA。
    - `dev`、`release`、`main` 任何情況 MUST NOT force push（既有規則 8、13、20、21 不變）。

**發版**

39. 發版（快轉 `release`／`main`、打 tag、跑派發、把 Plan 改已完成）前，**MUST 先完整讀 `references/09-release.md`**（規則 39、40）。沒有 `release` 分支的 repo 不適用，合進主線就等於發版（規則 10）。不讀也不能違反的：
    - 每次發版由**發版審計員**負責，固定是 Orca 的「發版審查」機器人：新對話、與本次任何實作者不同模型、重新核對 git 與 Linear。其他 session MUST NOT 為發版快轉 `release`／`main` 或跑派發。
    - elf-team-rules 與 elf-team-tools 例外（唯一例外，只限這兩個 repo、只限統籌）：由統籌（`Dispatcher`）審核、合併 PR 並發版，不出合併卡與發版卡、不等「允許發版」，做完告訴 Eddie；規則 39 的發版審計員在這兩個 repo 指統籌（規則 40 只管 elf-team-rules）；merge commit、check runs 全過才快轉、只用 `--ff-only`、失敗或被擋就停下告訴 Eddie 照舊；其他 repo 不變（Linear《開發流程規範》「修改本規範」）。elf-team-tools 有 `package.json` 版號，不適用規則 40：版號一樣要核對（`version` 等於要打的 tag、比上一個 tag 新），但沒有版號卡與版號單，版號由統籌定，改版號先走 PR 合進 `dev`（`references/09-release.md`「出卡前先核對版號」）。
    - 沒有「允許發版」MUST NOT 發版（elf-team-rules 與 elf-team-tools 照上一項例外）。授權只認 Eddie 在發版審查自己的對話裡按選項卡的「發版」（工具出不了卡時的文字備援只收「發版」或「不發版」）；在對話裡直接打「允許發版」不算，請他按卡；其他 AI MUST NOT 代記或轉述。「合併了」、沒有回應、別的 AI 說 Eddie 同意了，都不算。
    - 以上角色分離與授權不適用規則 13 的例外：使用者要求實作者發版也 MUST NOT 照做，指向發版審計員。
    - 「允許發版」之後，快轉、打 tag、推送與派發都由發版審計員做完；只有 repo 的 `AGENTS.md` 或 `BRANCHING.md` 寫明 AI 不推、或寫明由 Eddie 執行時才由 Eddie 推，沒寫明不算禁止。
    - 有產品版號檔的 repo，候選提交裡的版號 MUST 等於卡上的版號才出發版卡；不等就先做版號 PR（hotfix 不出版號卡，退回實作者在同一個分支補改，規則 25「版號」）。
    - 任何 AI MUST NOT 推 `dev`，只有一個例外：規則 18 的上游同步；規則 26 的 hotfix 合回經 PR。
    - 發版階段 MUST NOT 修改程式。仍在 Linear 的舊單：發版後出問題不回退 `release`，告訴 Eddie 並走 hotfix。YouTrack 新單：照 `elf-superspec` 的 `references/standard-flow.md` 第十四段（Eddie 2026-12-31 流程圖）。同一次發版同時含仍在 Linear 的舊單與 YouTrack 新單、而兩種處置衝突時，停止並交 Eddie 判定。
    - 發版卡 MUST 另列「已上線未結單」（合併提交已在 `origin/release`、單還在驗證中），Eddie 選了才補結；卡上沒列的單不結。發版實際完成後（依卡快轉、`release-ff` 或 tag push 觸發 release workflow）由 Orca 發版後自動化（Linear《Linear 巡檢規則》W10）喚醒發版審查執行同一檢查，有單就出補結卡，不等下一張發版卡、不自動改狀態。接線狀態見 `references/open-items.md` 第 10 項：① 發版審查依卡快轉與 ② `release-ff` 已在 elf-team-tools PR #88 接好，#88 已在 elf-team-tools v0.4.47 發版；③ tag push 觸發 release workflow 未接，需 Eddie 開產品 repo 單；不寫人工備援（Eddie 2026-12-26 item 1616：「不寫，把三條發版路徑接完」）。
40. 沒有產品版號檔的 repo（elf-team-rules、mcp-library）的發版與 tag 做法在 `references/09-release.md`。elf-team-rules 每次發版 MUST 打 annotated tag `vX.Y.Z`，版號由統籌依上一個版號定、做完告訴 Eddie（規則 39 例外）；已推送的 tag MUST NOT 移動或刪除。mcp-library 目前不打 tag。

## 3. 標準範本

### 每次操作前

```bash
git status                  # 工作目錄乾淨嗎？
git branch --show-current   # 現在在哪個分支？
git fetch --all --prune     # 遠端狀態是最新的嗎？
c=~/.local/share/elf-team-tools; g="$c/scripts/git-guard/install.sh"     # elf-team-tools 安裝用 clone 的 git-guard（規則 30）
[ -e "$c/.git" ] && [ -f "$g" ] && git -C "$c" tag --points-at HEAD 2>/dev/null |
  awk -F'[v.]' 'NR==1&&/^v[0-9]+\.[0-9]+\.[0-9]+$/{ok=$2+0>0||$3+0>=4}END{exit !(NR==1&&ok)}' ||
  g="<skillshare source>/scripts/git-guard/install.sh"                  # HEAD 不是剛好一個 v0.4.0 以上的 tag，或沒有這個檔案：改用凍結副本
sh "$g" --check .                                                       # git-guard 已安裝、沒被蓋掉？（規則 30；不跳過）
```

- `--check` 失敗：停下，把訊息給使用者看，請使用者照訊息安裝或更新；repo 被 husky 等蓋掉時，經使用者同意後執行 `install.sh --repo .`。
- 用哪一份 `install.sh`：`~/.local/share/elf-team-tools` 是 elf-team-tools 的安裝用 clone。只有 `git -C ~/.local/share/elf-team-tools tag --points-at HEAD` 剛好印出一個完整的 vX.Y.Z（只有數字，後面沒有別的字），逐段比數字是 v0.4.0 以上（v0.10.0 比 v0.4.0 新），而且 clone 裡有這個檔案時，才用 clone 的。沒有那份 clone、版本低於 v0.4.0、HEAD 不在 tag 上（例如 v0.4.0 之後的提交）、tag 帶後綴（例如 v0.4.0-rc.1）、HEAD 上有不只一個 tag，或沒有這個檔案時，用 `<skillshare source>/scripts/git-guard/install.sh`（`<skillshare source>` 是 `skillshare status` 的 Source 路徑）。`scripts/orca-setup.sh` 選 orca-cleanup-check 時用同樣的判斷。MUST NOT 因為找不到檔案就跳過 `--check`。

- 目前在 `main`、`release`、`dev`，而使用者要求「提交程式碼」或「修改內容」：立刻停止並回報。
- 要提交時，確認在開發分支（`feat/`、`fix/`、`docs/`、`chore/`、`test/`、`hotfix/`）上。

### 第 0 步：判斷類型

```bash
head -1 BRANCHING.md 2>/dev/null || echo "沒有 BRANCHING.md"
git remote -v
git branch -a
```

| 線索 | 推測 |
| -- | -- |
| `upstream` 指向外部作者的 repo | 第 1 種：貢獻型 fork |
| `upstream` 指向 `elf-express/` 底下的 repo | 第 2 種：私有 fork |
| 沒有 `upstream` | 第 3 種：自有專案 |

線索只能拿來提問，不能直接動手。確定類型後讀對應的詳細規範：

| 類型 | 說明 | 詳細規範 |
| -- | -- | -- |
| 第 1 種：貢獻型 fork | fork 原作者，自己用，也送 PR 回饋 | `references/01-contribution-fork.md` |
| 第 2 種：私有 fork | 以我們的第 1 種為基底的私有版本，不回饋 | `references/02-private-fork.md` |
| 第 3 種：自有專案 | 我們自己建立，沒有上游 | `references/03-own-project.md` |

### 整條鏈的流向

```
原作者 main ──快轉──▶ 第1種 main ──合併──▶ 第1種 dev ──快轉──▶ 第1種 release
                                                                │
                                                              快轉
                                                                ▼
                              第2種 release ◀──快轉── 第2種 dev ◀──合併── 第2種 main

第3種：feat/xxx ──合併──▶ dev ──快轉──▶ release ──快轉──▶ main

緊急修正（三種皆同，規則 25、26）：
origin/release ──開出──▶ hotfix/e-xx-name ──快轉──▶ release ──合回──▶ dev
```

### 新 repo 補上 BRANCHING.md

1. 依類型複製 `assets/BRANCHING-type1-contribution-fork.md`、`assets/BRANCHING-type2-private-fork.md` 或 `assets/BRANCHING-type3-own-project.md` 到 repo 根目錄，改名為 `BRANCHING.md`。
2. 把 `{{...}}` 換成實際值；不知道的值（例如部署位置）問使用者，不要自己編。
3. 主線不叫 `main`（例如 `master`）時，把實際名稱寫進 `BRANCHING.md`。
4. 在 `CLAUDE.md` 或 `AGENTS.md` 加一行：

```
動手前先讀 BRANCHING.md，依 elf-team-rule 規範操作分支。
```

5. 放入 `.gitattributes`，與 `BRANCHING.md` 分開成**獨立 commit**：
   1. 複製 `assets/gitattributes` 到 repo 根目錄，改名為 `.gitattributes`。repo 已有 `.gitattributes` 時，範本加在檔案**最前面**，原有規則一行都不動。
      為什麼：`.gitattributes` 後面的規則優先，加在前面，原有的規則（例如 LFS 的 `filter=lfs -text`）才會繼續生效。
      範本內容：文字檔一律 LF（第一行 `* text=auto eol=lf`，`.sh`、`.ps1` 也涵蓋在內，PowerShell 5.1 與 7 都讀得了）；`.bat`、`.cmd` 維持 CRLF（改成 LF 在 cmd 下會出錯）；圖片、字型、PDF、壓縮檔與 Office 檔明確標 `binary`，防止 `text=auto` 對少見格式誤判。中文編碼與 BOM 不在範本處理範圍。
   2. `git add .gitattributes && git add --renormalize .`（`--renormalize` 只重新處理已追蹤的檔案，不會把新加的 `.gitattributes` 加進 stage）
   3. `git diff --cached --ignore-cr-at-eol -- . ':!.gitattributes'` 輸出 MUST 為空，證明只改了行尾。
   4. `git diff --cached --name-only | wc -l` 的檔案數寫進 PR 描述；**超過 20 個**先停下來回報（初始值；只是停下確認，不是禁止提交）。要列出檔名時用 `git -c core.quotepath=false diff --cached --name-only`，中文路徑才不會變成八進位跳脫。
   5. 提交。
6. 經由開發分支（例如 `docs/branching-doc`）的 PR 合進 `dev`。

## 4. 禁止簡化

- MUST NOT 拿掉「第 0 步：判斷 repo 類型」，即使使用者說「照平常那樣做」。
- MUST NOT 把 `--ff-only` 改成一般 `merge`、`reset --hard` 或 force push 來「讓它過」。
- MUST NOT 省略快轉前的 `git log --oneline <目標>..<來源>` 預覽。
- MUST NOT 把衝突自行解掉再回報「已處理」。
- MUST NOT 把 `release` 的來源改成本地 `dev`；一律 `origin/dev`（本地 `dev` 可能沒更新）；hotfix 時為 `origin/hotfix/*`（規則 25）。
- MUST NOT 只用 `gh run list -b release` 判斷 release 的 CI 狀態（見規則 22）。
- MUST NOT 刪掉「一定要停下來回報」的任何一項。
- MUST NOT 在 `release`／`main` 上直接修改，緊急修正一律走 hotfix（規則 25–27）。
- MUST NOT 繞過 git-guard（`--no-verify`、改 `core.hooksPath`、改 hook），或未經使用者同意使用 `ELF_ALLOW`（規則 30）。
- MUST NOT 在 check runs 未全部通過、或沒有 CI 且使用者未明確同意例外時快轉 `release`（規則 28）。
- MUST NOT 由發版審計員以外的 session，或在沒有「允許發版」之前（elf-team-rules 與 elf-team-tools 例外：統籌審核通過後，規則 39），為發版快轉 `release`（第 3 種含接著快轉 `main`）或跑派發；repo 的 `AGENTS.md` 或 `BRANCHING.md` 規定 AI 不推時，發版審計員也不推（規則 39）。
- MUST NOT 拿掉或放寬規則 19 的清理關卡（先 `--dry-run`、群組全部已完成、清理實作者自己輸入 `yes`、發版完成前不刪、發版審計員不刪），也 MUST NOT 拿掉或放寬規則 39 的發版角色分離與「允許發版」（含只有發版審查能依 Eddie 在它自己對話裡按選項卡的選擇（或文字備援的「發版」）記下該留言、其他 AI 不得代記或轉述、AI 推 `dev` 只有規則 18 上游同步一種、hotfix 合回經 PR 的限制）。
- MUST NOT 把團隊 repo 的 Orca 工作區清理改回「使用全域」或打開任何刪除規則，也 MUST NOT 拿掉 `orca-setup.sh` 與統籌派工前的清理預覽檢查（規則 19）。
- MUST NOT 以 squash 或 rebase 合併開發分支 PR，一律用「Create a merge commit」（規則 37）。
- 已開 PR 後 MUST NOT 改寫歷史，一律新增 commit 修正（規則 38）。

## 5. 檢查清單

- [ ] 已載入 `using-superpowers`、本 skill 與團隊流程入口（新需求、新功能與 OpenSpec 請求先載入 `elf-superspec`；E-xx 續做、維運、發版、清理載入 `elf-linear-superspec`）
- [ ] 已確認 repo 類型（`BRANCHING.md` 或使用者確認）
- [ ] 新單在 YouTrack、照 `elf-superspec` 的 `references/standard-flow.md`；沒有因為開單或查重失敗改開到 Linear；仍在 Linear 的舊單照原流程結案
- [ ] 工作目錄乾淨、已 `git fetch --all --prune`
- [ ] 提交在開發分支上，分支名稱符合 `<類型>/e-<編號>-<短名>`
- [ ] 最後一次完整自測前已吸收最新 `origin/dev` 一次並跑過整套；交試車或開草稿 PR 前試合併一次，PR 開著時由 PR review 看衝突狀態，有衝突才合併重跑（規則 11「`dev` 前進時」）
- [ ] 開發分支的 PR 用 merge commit 合進 `dev`，沒有 squash 或 rebase（規則 37）
- [ ] 快轉 `release`／`main` 前已列出會帶進去的提交，使用者看過
- [ ] `release` 要快轉的提交 check runs 全部通過（或沒有 CI 而使用者已明確同意例外，規則 28）
- [ ] `release` 指向的提交在 GitHub 上的 check runs 全綠（`references/04`）
- [ ] hotfix 發佈後已經 `merge/release-*` 的 PR 把 `release` 合回 `dev`（規則 26）
- [ ] 發版前 Eddie 已在發版審查自己的對話裡按選項卡的「發版」（或文字備援的「發版」），發版審查已在單上記下「允許發版」（選擇、時間、提交、包含的單）；發版審計員是全新 session（不是實作者的 session）、與實作者不同模型；發版審計員以外的 session 沒有為發版快轉 `release`（第 3 種含接著快轉 `main`）、沒有跑派發（規則 39 的測試例外不算派發）；快轉、tag 與派發由發版審計員執行，repo 的 `AGENTS.md` 或 `BRANCHING.md` 寫明 AI 不推時才由 Eddie 執行（規則 39）
- [ ] 有產品版號檔的 repo：出發版卡前，候選提交裡的版號已等於卡上的版號（規則 39）
- [ ] 沒有任何 AI 角色推 `dev`（規則 18 的上游同步除外；規則 26 的 hotfix 合回經 PR）；除了發版審查記錄 Eddie 在它自己對話裡按選項卡的選擇（或文字備援的「發版」），沒有 AI 代記或轉述「允許發版」（規則 39）
- [ ] 發版後，發版審計員已把同一個 Spec 的每一張都依規則 10 改為已完成並留證據，清理實作者才開始清理（規則 39、19）
- [ ] 範圍寫「不發版」的單，已寫明由哪張單或誰負責發版（規則 39）
- [ ] 另開兩組以上 Spec＋Plan 時，放在同一個專案，有先後的已設 blocked by（規則 17）
- [ ] 同一個 Spec 底下有多張 Plan 時：驗收條件逐條標明 Plan、Spec 估點等於各 Plan 加總、有先後用 blocked by（規則 17）
- [ ] 同一個 Spec 底下第二張以後的 Plan 已建自己的 `docs/superpowers/state/E-<Plan>.yaml`，沒有改第一張 Plan 的 `E-<Spec>.yaml`（規則 17 ⑦、`elf-linear-superspec` 步驟 2）
- [ ] 估計 8 個 Task 以上才寫 Spec，不到 8 個只寫 Plan（規則 16）
- [ ] 同一個 Spec 的 Plan：全部寫完一起送審、Spec 寫了疊加順序、全部核准與憑證有效、統籌通過核准卡後才開工（規則 17）
- [ ] 每張都由實作者自測、開草稿 PR、修到自動 code review 通過（minor 也修；nginxWebUI 記為「本專案不跑」）；沒有相依的對 `dev`，有相依的暫對上一家的分支（規則 17）
- [ ] 有相依時：上一家開了草稿 PR 就把完整 SHA 通知下一家（沒有通知統籌），下一家已驗憑證、遠端與新樹 HEAD；最後一家寫完才一起交 Test driver；要等上游合進 `dev` 的，上游與下游各照沒有相依單張試車。上游有變動已停下游並逐張重驗（規則 17、31）
- [ ] 合併前已試車（沒有相依的試那張 PR，有相依的在最後一張 Plan 的分支上連整份 Spec 試，要等上游合進 `dev` 的照沒有相依），報告逐條列出；沒過或有 minor 的已退回寫的那一位修好並重試（規則 17）
- [ ] 試車通過後 PR review 已審查（含密碼外洩等安全問題）、轉正式，必要 CI 全過才出合併卡；有相依的已改以 `dev` 為 base、重核差異並重跑 CI，Eddie 依順序逐張合併，發版前維持「驗證中」（規則 17）
- [ ] 同一個 Spec 全部合入（沒有 Spec 的 Plan 各自合入）後才通知 Release review，有試車報告與 PR review 結論，Release review 已核對範圍與檢查才出卡，發版另獲 Eddie 授權；Release review 依規則 10 逐張結單、留言並確認 Spec 已關閉（規則 17、39）
- [ ] 有 Plan 寫明要等它合進 `dev` 的下一家時，PR review 確認合併後已通知 Dispatcher（規則 17）
- [ ] 同一專案有兩組以上未完成的單時，Spec 定案前已寫好「## 並行」，`理由：` 不列檔案（規則 32）
- [ ] 發佈後依 `references/05` 確認 `release`、`main` 與來源對齊
- [ ] `pr/`、`merge/conflict-*`、`merge/release-*` 已刪除；開發分支與 worktree 沒有在發版完成前刪除、沒有由發版審計員刪除，發版完成後由清理實作者（維運（`Ops`）機器人）依規則 19 清理，實作者沒有自己清
- [ ] 這台電腦的 Orca 對本 repo 關閉了工作區清理：`orca workspace cleanup preview --json` 裡本 repo 每一列都是 `keep`，而且 `cause` 是 `project-off`、`rules-off` 或 `not-removable`（規則 19）
- [ ] session 收尾時自己的暫存檔已清理，本單的 worktree 與分支（含沒用到的 `.ocrca/…`）已列在收尾留言（規則 36）
- [ ] 刪除 superpowers 工作區或移除 worktree 之前，已在 Plan 留言「Rulings I made」總表（規則 36）
- [ ] 單一 Plan 的 Task 數不超過 5，超過就拆成多張 Plan（有 Spec 時在同一個 Spec 底下；沒有 Spec 時各自驗收，相依寫在每張 Plan），同一個實作角色可以有兩張以上（規則 16）

## 6. 常見錯誤

| 現象 | 原因 | 正確做法 |
| -- | -- | -- |
| `gh run list -b release` 沒有任何 run，提交上卻有失敗的 check run | `release` 快轉自 `dev`，CI 是在 `dev` 上跑的，run 記在 `dev` 名下 | 查提交上的 check runs（規則 22、`references/04`） |
| 失敗的 run 沒有 log（`log not found`） | log 已過保存期限 | 讀 check run 的 annotations，常有失敗原因原文 |
| `gh run rerun` 回 `This workflow run cannot be retried` | run 太舊，無法重跑 | 下一個提交會重新觸發；不要為了清紅叉而做空提交，先回報 |
| 第 2 種初次建立時 `fatal: a branch named 'main' already exists` | 從第 1 種 clone，本地已有預設分支 `main` | 改用 `git init` 再加 remote（`references/02` A 節） |
| 設了分支保護後 `git push origin release` 被拒 | 設了「必須經過 PR」 | 依規則 20，只禁止 force push／刪除、限制 push 名單 |
| `git status` 出現 `?? .ocrca/` | Orca 把 worktree 建在 repo 裡的 `.ocrca/` | 把 `.ocrca/` 加進 `.gitignore`；skill 來源 repo 另加進 `.skillignore.local`，否則 `skillshare sync` 會連到 worktree 裡的重複 skill |
| `git status` 出現 `?? .orca/` | Orca 專案的工作樹位置設成 `.orca/worktrees`，repo 的 `.gitignore` 卻沒有 `.orca/` | 先把 `.orca/` 加進 `.gitignore` 並合併，再改工作樹位置；「ELF 機器人範本」面板的「檢查設定」會列出還沒忽略的 repo。skill 來源 repo 另加進 `.skillignore`，否則 worktree 裡的整份副本會同步成重複的 skill。MUST NOT 用 `git add -A` 把 `.orca/` 提交進去 |
| worktree 簽出成 CRLF | repo 沒有 `.gitattributes`，行尾交給各機器的 `core.autocrlf`；Git for Windows 安裝時預設設為 `true`（系統層 `C:/Program Files/Git/etc/gitconfig`），簽出時把 LF 轉成 CRLF | 依 §3「新 repo 補上 BRANCHING.md」第 5 步放入 `assets/gitattributes`，以獨立 commit 提交 |
| 合併狀態一直 pending | 安裝的 GitHub App 建了 check suite 卻從不回報 | 回報使用者，由管理員決定移除 App 或調整必要檢查 |
| `release` 快轉後 `main` 推不上去 | 有 bot 或人直接在 `main` 提交（例如舊的 `version.yml` 自動 bump 版號） | 停下來回報；舊專案依 `elf-cicd-versioning` 3.4 遷移 |
| 開發中的 worktree 與本機分支不見了，`orca workspace cleanup report` 有一筆 `removed` | Orca 的自動清理對這個 repo 開著（「使用全域」，或機器人頁的 Delete finished bot workspaces），它不看 Linear 與發版 | 依規則 19 把這個 repo 的工作區清理設為「關閉」；遠端分支還在就從遠端重建 worktree，提交沒推送過就停下回報 |
| Plan 已留完成 SHA、還沒發版，GitHub 上卻沒有那條分支或分支不含那個 SHA（巡檢 R16） | 遠端分支在發版前被刪 | 交統籌處理，由維運（`Ops`）用原本的完整 SHA 推回原名分支、不強推，推完留言「只是備份，未復工，不開 PR」；見 `references/07-cleanup.md` 規則 19「還沒發版的遠端分支不見了」 |
| 合進 `dev` 後 Plan 被自動標成已完成 | Linear 的 PR 自動化設定被改動，或沒有套用到這個 repo（正常是合進 `dev` → 驗證中） | 依規則 10：Plan 改回「驗證中」、Spec 改回「進行中」，留言觀察到的狀態變化與「實際尚未發版」 |

## 7. 待確認

未定、未實測與已決議的歷程在 `references/open-items.md`。碰到這些情況先讀它：PR 審查在 base 為 `release` 的 draft PR 上能不能運作（待確認 7）、沒有 `release` 的 repo 導入後怎麼清舊單（待確認 8）、維運（`Ops`）機器人擔任清理實作者的限制（待確認 9）、發版選項卡與「發版審查」機器人的限制（待確認 10）。
