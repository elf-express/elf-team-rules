# 規則 39、40：發版

（原文自 `SKILL.md` 搬出，規則編號不變；文中提到的其他規則對照 `SKILL.md` 同編號、同名標題，「待確認」對照 `references/open-items.md` 同編號。）

39. 本規則只適用於有 `release` 分支（已導入 dev／release，第 1–3 種）的 repo；沒有 `release` 分支（還沒導入 dev／release）的 repo 維持規則 10 的「merge → 已完成」，合進主線就等於發版。
    發版是獨立的一步，包括快轉 `release`（第 3 種接著把 `main` 快轉到 `release`），以及有派發步驟的 repo 跑派發（例：`skillshare sync`）。每次發版 MUST 由**發版審計員**負責。
    - **發版審計員**：固定由 Orca 的「發版審查」機器人擔任（Eddie 2026-12-17 決定；原本由「審計員」機器人擔任，它 2026-12-18 起改名「規格審計」，現在只審規格與計畫）。不用每次確認是誰。下面三點不變：每次發版開新對話（不是任何實作者的 session）、與本次任何實作者不同模型、重新核對 git 與 Linear。「本次任何實作者」指為這一版包含的單寫過程式、commit，或控制、派工過的每個 session、subagent 與機器人（含統籌、subagent-driven 的控制者）。三點有任一點不成立就停下告訴 Eddie。沒有「允許發版」之前 MUST NOT 發版。清理由清理實作者（Orca 的「工作區清理」機器人）在發版完成後做（規則 19），本單的實作者與發版審計員都不清理。
    - **elf-team-rules 例外**（Eddie 2026-12-24，Linear《開發流程規範》「修改本規範」、《分支規範》「發版由誰執行」）：這個 repo 由統籌（`Dispatcher`）審核、合併 PR 並發版，本規則與規則 40 寫的發版審計員與發版審查，在這個 repo 指統籌；其他 repo 不變，仍由發版審查擔任，這是唯一例外（只限 elf-team-rules、只限統籌）。修改內容由文件維護跟 Eddie 談好就是授權：統籌審核通過後直接把 PR 合進 `dev` 並發版，不用再經過 Eddie，不出合併卡與發版卡，不等「允許發版」；本規範各處寫在「允許發版」之後才做的步驟（含規則 26 的 hotfix 合回 `dev`），在這個 repo 改為統籌審核通過之後。版號由統籌依上一個版號定，做完把版號、提交與結果告訴 Eddie。合併方式（merge commit，規則 37）、發佈前 check runs 全部通過（規則 28）、只用 `--ff-only` 快轉與停止條件都照舊：失敗、衝突或被 git-guard、ruleset 擋下就停下告訴 Eddie，MUST NOT 繞過 hook 或 ruleset、MUST NOT force push。
    - **發版選項卡**：發版審查收到試車員（`Test driver`）驗收整份 Spec 通過的通知（hotfix 沒有合併卡，是 PR 審查複審通過的通知，卡上多寫一行審查結論），或 Eddie 說「出發版卡」時（通知只是叫它出卡，不是發版授權；Linear《流程步驟 7》「發版選項卡」第 1 點），列出 `origin/release..origin/dev`（hotfix：`origin/release..origin/hotfix/*`）之間所有還沒發版的合併（含先前「暫時不發版」的），整理發行說明與版號（規則 40），連同候選提交、它的 check runs（規則 28）與目前 `release` 的提交，出卡給 Eddie：「1 發版，版本號 vX.Y.Z／2 暫時不發版／3 其他」。卡開著時又有新合併，換一張新卡。
      **出卡前先核對版號**（Eddie 2026-12-20）：有產品版號檔的 repo（`cicd/elf-cicd-versioning`），MUST 先看候選提交裡的版號（`git show <候選 SHA>:package.json` 的 `version`；沒有根 `package.json` 的 .NET repo 看 `Directory.Build.props` 的 `<Version>`，例：ELF.Modules 是 `backend/Directory.Build.props`；兩種都找不到、而 repo 不是規則 40 那兩個時，停下問 Eddie 版號寫在哪，MUST NOT 當成沒有版號而略過）是不是等於卡上要寫的版號、而且比上一個 tag 新。不是就不出發版卡：改出「版號卡」寫出目前版號與提議的版號，「1 開版號單 vX.Y.Z／2 暫時不發版／3 其他」；Eddie 選 1，就交接給規格草擬 `<repo> 需要版號 vX.Y.Z`，由它開單做版號 PR（`chore(release): vX.Y.Z`，或 Eddie 指定併入的那張單），合進 `dev` 後再照常出發版卡。沒有選項卡時只收「開版號單」或「不發版」。發版審查自己不改版號。為什麼：dsh-browser v0.1.2（2026-12-20）出卡時 `package.json` 還是 0.1.1，照卡發下去 tag 與版號對不上，`release.yml` 的 `verify` 會失敗。
      check 還在跑就等跑完再出卡；有失敗就不給「發版」選項，只寫原因；規則 28 的「專案沒有 CI」寫成「例外發版 vX.Y.Z（內容未經自動測試）」。沒有選項卡可用時（文字備援），只收「發版」或「不發版」這兩個詞，不收單獨一個「1」。一次 hotfix 只出一張卡（沒有合併卡）。沒有 `release` 的 repo 不出發版卡（本規則開頭）。
      卡上 MUST 另列一區「已上線未結單」：該 repo 狀態還是「驗證中」、但合併提交已在 `origin/release` 上的單（之前的發版帶出去卻沒有結單）。找法：Linear 上這個 repo 的專案（或 PR 連結指向這個 repo）裡狀態是驗證中的單，取它的每一個 PR：全部都已合併、沒有還開著的 PR，而且每個合併提交 `git merge-base --is-ancestor <SHA> origin/release` 都成立的才列（一張單有好幾個 PR 時，只上線一部分不列）；合併後被 revert 的不列（`git log origin/release --grep "This reverts commit <SHA>"` 有結果就是被 revert 過）。每張寫出合併提交與第一個包含它的 tag（`git tag --contains <SHA> --sort=creatordate | head -1`）；沒有 tag 的 repo 寫目前的 `origin/release` 提交，條件 ③ 改看該 repo 在 `release` 上的部署或派發證據（例：mcp-library 的 Docker Publish run）；沒有就寫「無」。這一區不影響版號與發行說明。
      沒有還沒發版的合併、只有已上線未結單時，出「補結卡」：「1 補結這 N 張／2 暫時不處理」；沒有選項卡時的文字備援只收「補結」或「不處理」。選 1 只結單，不快轉、不打 tag：先依「選了之後」重新 `git fetch` 核對，清單與卡上不同就出新卡；相同才在其中一張單上記錄 `補結授權（Eddie 在補結卡選「1 補結這 N 張」，原文「<他回的字>」，YYYY-MM-DD HH:mm，補結 E-yyy、E-zzz；發版審查記錄）`，再照「發版後」的核對逐張補結。選 2：單維持驗證中，不留言，下一張卡會再列出。
      為什麼（已上線未結單）：「只結這一版包含的單」讓更早的發版漏結的單沒有人負責；發版卡只列還沒上線的合併，這些單永遠不會出現在卡上（nginxWebUI 2026-12-18：v5.10.0 發版後仍有 31 張在 v5.6.0～v5.9.1 已上線的單停在驗證中，Eddie 決定改由發版卡補結）。
    - **選了之後**：選「發版」時，發版審查先重新 `git fetch`，提交、`release` 或 check 與卡上不同就出新卡；相同才在單上留言記錄：`允許發版（Eddie 在選項卡選「1 發版 vX.Y.Z」，原文「<他回的字>」，YYYY-MM-DD HH:mm，提交 <SHA>，包含 E-xxx，補結 E-yyy、E-zzz（卡上沒有已上線未結單就寫「補結：無」）；發版審查記錄）`，再快轉 `release` 到這個提交。快轉失敗就留言「未發版：<原因>」並停下，這次授權用掉了，要重新出卡。留言位置：該工作單；Plan 群組為群組內任一張 Plan 或其 Spec。選「暫時不發版」：單維持「驗證中」，在單上留「已出發版卡，Eddie 選暫時不發版」，下一張卡會一起帶上。選「其他」：照 Eddie 寫的做，再出新卡；只有不需改動的「發版」才算第一個選項。Eddie 在發版審查的對話裡直接說「允許發版」也可以：先列出卡上的內容，再照選「發版」的步驟做，原文寫他說的話（Linear《流程步驟 7》「發版選項卡」第 6 項）。
    - **發版審計員的職責範圍**：推送只限快轉 `release`／`main`、規則 26 的 hotfix 合回 `dev`，與這一版的 annotated tag（`git push origin vX.Y.Z`：elf-team-rules 照規則 40，有產品版號檔的 repo 照 `cicd/elf-cicd-versioning` 規則 11–13）；另外執行 `skillshare sync`（規則 40）（誰執行依下方 repo 規定與過渡）。任何 AI 角色 MUST NOT 推 `dev`，只有兩個例外：① 發版審計員在「允許發版」後執行規則 26 的 hotfix 合回（`git push origin dev`）；② 規則 18 的上游同步合併（第 1、2 種，只含上游提交、沒有衝突，任何 AI 角色都可以推）。清理實作者只跑 `release-cleanup`。為什麼：`dev` 只經 PR 進，AI 直接推會繞過審查；這兩個例外一個與發版同一則授權、一個只搬已審過的上游提交。
    - **發版前**：MUST 重讀 PR、候選 SHA、所有 required check（規則 28）、`release` 快轉條件與部署／sync 證據；MUST NOT 在發版階段修改程式或補實作。
    - **發版後**：MUST 依規則 10 的三個條件把 Plan 改為已完成並在 Plan 留證據（「依 E-xxx 的『允許發版』，提交 <SHA>」）。只結這一版包含的單，以及「允許發版」（或補結卡的「補結授權」）留言列出的已上線未結單；沒列的單維持原狀。這一步適用於該次發版帶出去的每一張 Plan。補結的單一樣逐張核對規則 10 的三個條件（① 改為該單每一個 PR 的合併提交都已在 `origin/release` 上、沒有還開著的 PR；② 看每一個合併提交的 check runs；③ 看包含它的那次發版已生效），留言「補結：依 E-xxx 的『允許發版』（或『補結授權』），本單已於 vA.B.C 上線（沒有 tag 的 repo 寫 `release` 提交 <SHA> 與部署證據），合併提交 <SHA>」；任一條件查不到就不結，在回報裡列為沒結的單與原因。完成後告訴 Eddie 版號、結了與沒結的單、上一個 `release` 提交，並通知「安全性檢查」機器人新版已上線。發版後出問題不回退 `release`，告訴 Eddie 並建議走 hotfix（規則 25）。Plan 群組（規則 17）要群組內每一張（例：E-391 的 E-392 與 E-425）都改為已完成，清理實作者才可開始清理（規則 19）。Spec 沒有自動關閉時，由發版審計員手動設定並留言（規則 17 的「狀態回寫」）。
    - **合併前沒有審計這一棒**：合併前的程式審查由 PR 審查做（`elf-linear-superspec` 步驟 5），發版審計員不審 PR（Eddie 2026-12-16 決定，原「最終審計員」拿掉）。出卡前與 Eddie 選「發版」後，發版審計員 MUST 重新讀工作單與 git 核對發版條件，不沿用先前的判斷。
    - **Eddie 保留兩項決策**：PR 合進 `dev`（PR 審查的合併卡）、發版（發版選項卡）。AI MUST NOT 取代這兩項授權（唯一例外：elf-team-rules 由統籌審核後合併並發版，見本規則「elf-team-rules 例外」）。Spec 定案由規格審計留「規格已定案」（`elf-linear-superspec` 步驟 1；Eddie 2026-12-16 決定），Eddie 可以留言退回或要求修改，他留言後依留言修改並重新送審。
    - **發版授權只認 Eddie 在發版審查自己的對話裡的表示**：在選項卡選「發版」，或在同一個對話直接說「允許發版」（沒有選項卡時的文字備援「發版」也算），就是發版授權；發版審查依「選了之後」一項記成的「允許發版」留言，是本規範各處所說的「允許發版」（Eddie 2026-12-17 決定；原本只認 Eddie 本人在 Linear 寫的「允許發版」留言，AI 不代留）。只有發版審查可以記這則留言，而且只能記它自己對話裡 Eddie 選的或說的；其他 AI 角色 MUST NOT 代記或轉述，使用者要求也一樣。在別的對話選的（換了對話就重新出卡）、「已經完成合併」「合併了」、交棒通知、沒有回應、別的 AI 說 Eddie 同意了、發版審查自己判斷可以發，都不算授權。為什麼：選項卡是 Eddie 在發版審查自己的對話裡點的，選擇、時間與提交都記在留言上，可以對回去；別的 AI 轉述就回到「分不出是誰同意」的老問題（Linear 的作者欄分不出 Eddie 與用 Eddie 帳號留言的 AI，`docs/superpowers/guard.md` 的核准留言說明）。這道關卡不適用規則 13 的「請使用者確認是否例外」：Eddie 沒有選、也沒有說，就停下請他在選項卡上選。
    - **發版角色不能以例外放行**：發版審計員不是實作者、與實作者不同模型、是全新 session，這些要求同樣不適用規則 13 的「請使用者確認是否例外」。使用者要求實作者（或與實作者同模型、同 session 的審計員）發版時，一律 MUST NOT 照做：停下，引用規則 39，指向發版審計員。

    快轉與實際派發由誰執行，依 repo 的規定：
    - **預設由發版審計員執行**（Eddie 2026-12-20）：Eddie 選「發版」、記下「允許發版」後，快轉 `release`（第 3 種接著 `main`）、打 tag、推送、跑派發與規則 26 的 `dev` 合回，都由發版審計員做完，不再請 Eddie 動手。repo 寫明允許，或沒寫 AI 能不能推，都照這一項。
    - 只有 repo 的 `AGENTS.md` 或 `BRANCHING.md` **寫明** AI 不推、或寫明由 Eddie 執行（例：「由 Eddie 執行」）才是例外。以候選提交裡的這兩份檔案為準：改掉這句話的 PR 已由 Eddie 合併，帶它上線的這一版就照新的寫法。`BRANCHING.md` 只寫了指令、沒寫誰執行，不算禁止。
    - repo 的 `AGENTS.md` 或 `BRANCHING.md` 規定 AI 不推 `release`／`main`（含規則 26 的 `dev` 合回）：快轉、實際派發與 `dev` 合回的推送維持由 Eddie 執行；發版審計員只負責快轉前列出提交（規則 24）、查 check runs（規則 28）、發版前後的核對與留證據、發版後驗證，以及通知其他相關的單，MUST NOT 自己推或跑派發。Eddie 推好後說「推好了」，發版審計員先核對推上去的提交就是卡上那一個，才繼續發版後的步驟。
    - 推送被 git-guard、GitHub ruleset 或權限擋下：留言「未發版：<原因>」（`release` 已經推上去、後面才失敗的，寫清楚做到哪一步），停下告訴 Eddie，MUST NOT 繞過。
    為什麼（改成預設可以推）：原本「沒寫明視同不能推」，像 ELF.Modules 這種 `BRANCHING.md` 沒寫誰推的 repo，Eddie 在卡上選了「發版」還要自己到終端機快轉、打 tag；選「發版」時版號、提交與 check 都已在卡上，再請他推一次沒有多一層把關。授權、角色分離與推送前的核對都不變。

    過渡：E-425 發佈前，`release` 上的 AGENTS.md 仍禁止 AI 推 `release`／`main`，所以只有 E-392、E-425 這個 Plan 群組（連同已在 `dev` 的 E-424）的這一次發版，由 Eddie 在「允許發版」後自己執行快轉與 `skillshare sync`，發版審計員做發版前後的核對與證據，不推也不跑 sync；E-425 發佈後的下一次發版起，改由發版審計員在「允許發版」後執行。這一句不表示這一次 AI 可以推 `release`，也不表示之後永遠由 Eddie 執行；清理不在過渡範圍，發版後照規則 19 由清理實作者執行。

    限制與例外：
    - 發版審計員以外的 session MUST NOT 為發版快轉 `release`（第 3 種含接著快轉 `main`），也 MUST NOT 跑派發。
    - 第 1、2 種同步上游時快轉 `main` 與 `main` → `dev` 的同步合併（`references/01-contribution-fork.md` B1、B2，`references/02-private-fork.md` B1、B2）不是發版，不受本規則限制（`dev` 的推送見規則 18）。
    - 測試例外（不算派發，任何 session 都可以執行）：`skillshare sync --dry-run`，以及用拋棄式 `XDG_CONFIG_HOME`（`targets` 為空或只指向暫存目錄，且 `sources.skills` 指向自己的 worktree，不指向共用的 `release` clone）執行的 skillshare 指令或 `elf-team-rules/scripts/validate.sh`。這些都不會改動實際的目標與共用的來源。

    相關的單：
    - 其他相關的單合進 `dev` 後停在「驗證中」，等發版審計員通知，才做各自的發版後驗證並留證據；結單由發版審計員依「發版後」一項執行（規則 10）；清理一律由規則 19 的清理實作者執行，相關單的 session 不各自清理（規則 36）。
    - 單的範圍寫「不發版」時，MUST 同時寫明由哪張單或誰負責發版。

    為什麼：E-316 與 E-309 一起發版時，兩個 session 都準備快轉 `release`／`main`，由審計員臨時指定 E-309 執行才沒有重複（2026-10-18）；nginxWebUI E-286／E-287 寫了「不發版」，合併後沒有任何一張單負責發版（後來另開 E-330）。
    為什麼（發版審計員）：避免同一個 AI 自己審、自己上線；實作與發版拆給不同模型與全新 session（清理在發版後由「工作區清理」機器人依規則 19 執行，Eddie 2026-12-16 決定），上線的最終業務決定仍留在 Eddie 的「允許發版」（E-391）。
    為什麼（過渡）：新規則發佈前 `release` 上的 AGENTS.md 還是舊的，這一次若讓 AI 推 `release`，等於規則還沒生效就先違反現行 AGENTS.md；只限定這一個群組，是為了不讓例外變成常態（E-391，Eddie 2026-10-25 決定）。
40. 沒有產品版號檔的 repo（elf-team-rules、mcp-library），目前的發版方式是：依規則 24、28 快轉 `release`，再快轉 `main`；有派發步驟的照做（elf-team-rules：統籌（規則 39「elf-team-rules 例外」）審核通過並合併後執行快轉 `release`、`main` 與 `skillshare sync`，並依規則 39 負責列出提交、查 check runs、發版後驗證與通知，E-425 發佈前的這一次例外見規則 39 的過渡條款；mcp-library：由 push `release` 觸發 Docker Publish）。
    - **elf-team-rules 每次發版 MUST 打 tag**（Eddie 2026-12-16 決定）：`release`、`main` 快轉並推送後，在 `release` 指向的提交打 annotated tag `vX.Y.Z` 並 `git push origin vX.Y.Z`；tag 推上去才算發版完成（規則 10 的條件 ③）。版號由統籌依上一個版號定，做完把版號告訴 Eddie（Eddie 2026-12-24，規則 39「elf-team-rules 例外」；2026-12-17 起原本由發版審查提議、寫在發版選項卡上，Eddie 選「發版」才同意，更早由 Eddie 在「允許發版」留言寫明）。已推送的 tag MUST NOT 移動或刪除。沒有版號檔要改，不走 `cicd/elf-cicd-versioning` 的版號 PR。
    - mcp-library：不打 tag、不改版號。mcp-library 的 `docker-publish.yml` 已經接受 `v*.*.*` tag，但在 E-337 導入產品版號與 `vX.Y.Z` tag 之前不推 tag。
    為什麼：`cicd/elf-cicd-versioning` 只涵蓋有產品版號與 `release.yml` 的應用程式，這兩個 repo 的發版方式原本沒有寫在任何規則裡（2026-10-19 查證：`gh api repos/elf-express/{mcp-library,skillshare-source}/tags` 都是空的）。
    為什麼（elf-team-rules 打 tag）：各機器的自動更新（`scripts/elf-auto-update.cjs`）只跟 `origin/release` 上版號最大的 `v*` tag，已經有 `v1.0.0`；只快轉不打新 tag，裝了自動更新的機器會停在舊版。
    為什麼（elf-team-rules 改由發版審計員）：與規則 39 相同，避免同一個 AI 自己審、自己上線（E-391）；發版仍要有 Eddie 的「允許發版」。這是 2026-12-24 以前適用的理由；之後這個 repo 改由統籌審核、合併並發版，不等「允許發版」，見規則 39「elf-team-rules 例外」。
