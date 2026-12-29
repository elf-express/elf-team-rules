# 步驟 2：using-git-worktrees → Plan（計畫核准後才做，排在步驟 3 之後）

（文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

**前置條件只適用 Spec／Plan**：單一開發工作單（hotfix 單與版號單）沒有核准憑證這一關：它們在規格審計留「計畫已核准」、統籌派工後，由單上 `實作角色：` 指定的主線實作者做下面第 1–6 項，不建狀態檔（見「先分流」）。

**Plan 要三項都成立才執行本節**（有沒有 Spec 都一樣）：① Plan 上有有效的「計畫已核准（…）」留言，且之後沒有未重新核准的「計畫已修改 vN」或「核准撤回」，統籌已通過核准卡、留了「已派工」；② 核准憑證已由規格審計依步驟 3 第 9 項建立，並依 elf-team-rule 規則 31 驗過：同一台由統籌先 `verify`，模型、相依等條件齊備後建樹派工，實作者接手再驗；不同台由統籌先請實作者在目標機只 `verify`，回報 Plan、版本與結果，驗過才定派工模型（必要時出派工模型卡）、失敗退回規格審計，派工後才由實作者建樹（請驗不算派工，不提前建樹；依 Linear《流程步驟 2》串接的執行細節）；③ 相依條件已確認——blocked by 的單都已到達本 Plan 需要的狀態：群組外會改 repo 的單以**已合進 `dev`** 為準，本 Plan 的基線是它們合併後的 `origin/dev`；同一個 Spec 的 Plan，或同一件工作拆出、沒有 Spec 而在 Plan 寫明上一家與下一家的 Plan 之間，不套這條：沒有相依的不等、從 `origin/dev` 開；有相依的等上一家開草稿 PR 的通知，基線是通知裡的完整 SHA（不等上游試車、審查或 CI；Plan 寫明要等上游合進 `dev` 的照舊等合併，合併後由統籌通知開工，`references/orca-handoff-pr.md`「別張單在等這次合併」）；`[維運]` 單以狀態**已完成**為準；相依單已取消時，要先確認本 Plan 不再依賴它才算成立，仍依賴就回步驟 1 和使用者談。

**三項齊備、派工模型定好就建**：核准、憑證與相依都成立，再加派工模型已定（下一段；憑證驗過就定，包含還在等前一張的 Plan，不等相依成立；需要出卡的那一張要等 Eddie 選），就建，不必再等其他決定；統籌不在 `orca bot list` 時不建，先請文件維護（`Docs upkeep`）出卡建立，建好後照上面做（沒有替代路線）。任一項不成立就停在步驟 3，不建 worktree、不開分支、不 commit 狀態檔；使用者催促、指令已就緒、「只是先開好暖機」都不是例外，要提前建只能由使用者明確推翻本條。為什麼：核准前沒有本 Plan 的 worktree，Guard 沒有保護對象（主目錄的分支不符合 Guard 認得的格式，一律放行），核准前不在主目錄寫實作檔靠 elf-team-rule 規則 31 與步驟 3 第 1 項；計畫被退回或相依單改了基線時，先建的分支、狀態檔與基線測試都要回頭清掉重做。

**主線派工前先定誰寫、誰審**：統籌在建 worktree 與派工之前，MUST 照難度套固定組合（困難、中等：Claude 當時的預設 Opus 寫；簡單：最新的 Claude Sonnet 寫；都由 `dsh` 最新的 DeepSeek Flash 審；Eddie 2026-12-25，item 1257），在 worker 實際會跑的那一台查實際模型 id 後直接派，不等 Eddie。只有三種情況那一張才出「派工模型卡」、Eddie 選了才派：審查模型和同組任何實作模型相同、組合裡的模型不能用、Eddie 對那張單只指定了一半。做法、難度、出卡選項與記錄格式 MUST 先讀 `references/orca-dispatch-model.md`。hotfix 單與版號單也由統籌派工，照同一套（`references/orca-hotfix-version-tickets.md`「派工與開工」）。

1. 動手前先確認 repo 屬於分支規範的第幾種（看根目錄 `BRANCHING.md` 或 README 開頭），不確定就問。
2. 分支名稱 `<類型>/e-<Plan 編號>-<英文短名>`，例如 `feat/e-32-fx-rate-sync`。類型：`feat`、`fix`、`docs`、`chore`、`test`、`hotfix`。英文短名小寫 kebab-case。GitHub PR 自動化靠分支名稱裡的編號對應到 Plan。**不要**用 Linear 產生的 `gitBranchName`（會帶中文與全形符號，在 Windows、CI、shell 容易出問題），也不要用個人前綴（如舊的 `tw199501/`）。
3. 一般分支從最新的 `origin/dev` 開出（Plan 指定沿用沒有工作樹的既有分支時例外，本機有或只有遠端有都一樣，見第 4 項「接回既有分支」）；hotfix 是單一工作單，用該單編號，從 `origin/release` 開出。同一個 Spec 的 Plan，或同一件工作拆出、沒有 Spec 而在 Plan 寫明上一家與下一家的 Plan 之間（規則 17「疊加分支」）：統籌一開始就全部派出去；沒有相依的各張從 `origin/dev` 開；有相依的等上一家開草稿 PR 的通知，由自己建 worktree，從通知裡的完整 SHA 開，也就是上游自己跑過測試、已推送並開草稿 PR 的那個提交（規則 17「疊加分支」(3)(4)）；上游已合入 `dev` 時，先核實 `origin/dev` 包含交付 SHA。每張各開自己的草稿 PR，base 是上一家的分支，上一家合進 `dev` 後改成 `dev`。實際疊加的開分支前先 `git fetch origin`，核對遠端提交等於交付 SHA，從那個 SHA 開，換電腦做也一樣；建好後核對新 worktree 的 HEAD 也等於交付 SHA（規則 17「疊加分支」(5)）。為什麼：分支名稱可以指向新提交，固定交付 SHA 才能確認下游接到的版本有相符的自測證據。
4. worktree 一律用下面的方式建，using-git-worktrees 不必再問要不要建。位置不寫死：有 Orca 的電腦由 Orca 的專案設定「工作樹位置」決定，團隊專案設成 `.orca/worktrees`（在 repo 裡，該 repo 的 `.gitignore` 要有 `.orca/`），對不對用「ELF 機器人範本」面板的「檢查設定」核對；規則、腳本與交接訊息 MUST NOT 自己拼路徑，要用時看 `orca worktree create` 回傳的 `worktree.path` 或 `git worktree list`（每個人的 Orca 設定不同）。`node_modules` 不在工作樹之間共用：Orca 專案設定的「工作樹共用路徑」與 `orca.yaml` 的 `worktree.sharedDirectories` MUST NOT 列 `node_modules`，每個工作樹自己安裝（為什麼：實測一個工作樹執行 `pnpm install`，主目錄與其他工作樹的套件被刪掉或被換版本，而且不報錯）；「檢查設定」會列出已經是連結的工作樹。不用 Claude Code 的 `EnterWorktree` 建 worktree（它不經 Orca，不會照規則 10 命名分支、連單與跑 setup）。先 `git fetch origin`，再依電腦有沒有 Orca 分兩種建法：
   - **有 Orca 的電腦**（統籌、實作者是 Orca 機器人時都屬於這種）：MUST 用 Orca 命令列建，直接出現在 Orca 該專案底下；實際位置在回傳的 `worktree.path`：
     ```bash
     orca worktree create --repo path:<主倉庫路徑> --name e-<Plan 編號>-<英文短名> \
       --branch <第 2 項的分支名稱> --base-branch origin/dev \
       --linear-issue E-<Plan 編號> --setup <inherit|skip> --no-parent --json
     ```
     - `--branch` MUST 給第 2 項的分支名稱；不給時 Orca 用自己的預設名稱，不符合規則 10。
     - `--base-branch`：一般用 `origin/dev`，hotfix 用 `origin/release`；要用到上游程式的 Plan 用直接上游交付的完整 SHA。
     - `--setup`：預設 `inherit`，照專案 `orca.yaml` 的 setup 執行。setup 會在宿主機執行 Plan「測試環境」不准在宿主機跑的指令時用 `skip`，並在派工留言寫明。例如 nginxWebUI 的 setup 會跑 `npm ci` 與 `mvn`，它的 Plan 卻規定宿主機不直接執行 Maven、npm。`skip` 只是不在宿主機跑 setup，依賴仍 MUST 照 Plan 的「測試環境」安裝（例如在容器裡跑 `npm ci`），才跑基線測試。`elf-express/core` 的 worktree 不論誰建、哪一種（含本項的接回既有分支與試車員的唯讀 worktree）MUST 用 `--setup skip`。依賴自己用 `CI=1 pnpm install --frozen-lockfile` 安裝。建好後照 elf-team-rule 第 3 節「每次操作前」跑一次 `install.sh --check .`；不是 exit 0 就停下，交統籌還原。
     - `--no-parent`：不要把 worktree 記成呼叫者（例如統籌機器人的資料夾）底下的子工作區。Orca 側邊欄要把 Plan 排在 Spec 的工作區下面時，把 `--no-parent` 換成 `--parent-worktree path:<Spec 工作區的路徑>`（實測可用）。
     - 建好後讀 `--json` 輸出，確認 `path`、`branch`、`head` 符合預期：`head` 等於 `--base-branch` 的 SHA，分支沒有設定上游。
     - **hotfix 單與版號單**：照 elf-team-rule 規則 31 由統籌建（不在實作者同一台電腦時由實作者建），用同一個指令，`<Plan 編號>` 換成該單編號；版號單從 `origin/dev`、hotfix 從 `origin/release` 開。
     - **接回既有分支**：Plan 已核准並指定沿用某條既有分支（本機有，或只有遠端有），而那條分支沒有工作樹時，由統籌接回，其他前提照舊。這只是第 3 項「從最新的 `origin/dev` 開出」的例外，不是用 `orca worktree create` 的例外：仍 MUST 用下面的指令，不改用 `git worktree add` 或 Orca 介面。
       1. 接回前確認：憑證 `verify` 通過；分支最新提交等於 Plan 指定的完整 SHA；`git worktree list` 與 `orca worktree list` 都沒有佔用；Orca 自動清理已關閉（在該 repo 裡執行 `node ~/.local/share/elf-team-tools/scripts/orca-cleanup-check.cjs`，exit 0 表示已關閉；那份 clone 不在或低於 v0.4.0 時，照 elf-team-rule 規則 19「Orca 的自動清理」處理：先安裝或更新 elf-team-tools，做不到就停下來告訴 Eddie，不派工、不開工）。只有遠端有、本機沒有同名分支時（Eddie 2026-12-25，統籌的 item 1258：「可以，之後同樣情況也這樣做」，「每次都核對提交相同，不符就停下」），先建同名本機分支，不推送：
          ```bash
          git fetch origin
          git rev-parse origin/<原分支>          # MUST 等於 Plan 指定的完整 SHA
          git branch --track <原分支> origin/<原分支>
          git rev-parse <原分支>                 # MUST 也是同一個 SHA
          ```
          Plan 沒寫完整 SHA 時沒有東西可核對，照不符處理（第 4 小點）。建好後照下面第 2、3 小點接回，接回前後的核對全部照舊。
       2. 用 `orca worktree create`，`--branch` 填原分支，`--base-branch` 填該完整 SHA，並連上原 Plan。setup 照該 Plan「測試環境」的限制，不准在宿主機跑就跳過（`--setup skip`）：
          ```bash
          orca worktree create --repo path:<主倉庫路徑> --name e-<Plan 編號>-<英文短名> \
            --branch <原分支> --base-branch <原分支最新提交的完整 SHA> \
            --linear-issue E-<Plan 編號> --setup <inherit|skip> --no-parent --json
          ```
       3. 接回後確認：分支名稱與 SHA 都和原本相同（`--json` 輸出的 `branch`、`head`）、連到原 Plan（第 6 項的 `linkedLinearIssue`）、`git status` 乾淨、狀態檔對得到原 Plan（第 7 項；已有就不再建），實作者再跑一次 `verify`。路徑一律讀輸出的 `worktree.path`。接回時照這裡核對，不套用上面新開分支的「分支沒有設定上游」。
       4. 任一項不符就停下回報，不改用別的指令、不重試、不自己刪多出來的分支或工作樹，也不改寫原分支歷史、不推送。

       為什麼：實測（2026-12-24，Orca 1.4.321，本機 macOS、暫存 repo）：上面的指令掛上同一條分支、同一個 SHA，沒有新開分支、reflog 沒有新紀錄，`linkedLinearIssue` 已設好；`--setup skip` 時工作樹是乾淨的。`--base-branch` 給 `origin/dev`、較舊的 SHA 或不給時，Orca 回報成功，卻另開一條加數字後綴的新分支；分支已經被掛上、或只有遠端有這條分支時也一樣。同名的舊資料夾還在時，分支是對的，但資料夾名稱會多一個後綴，所以路徑要讀 `worktree.path`。`--setup inherit` 在那個 repo 被跳過並出警告，因為它的 `orca.yaml` setup 還沒被核准；`--setup run` 才會執行。Orca 的說明只寫了後綴、沒寫這種用法，之後的版本可能改；遠端主機與 Windows 未測。只有遠端有時先建同名本機分支再接回：2026-12-25 統籌在本機 macOS 用 E-633 做過一次，分支名稱、SHA、連單與 `git status` 都正確，Orca 沒有另開加後綴的分支；遠端主機未測。
     - **試車員的唯讀 worktree**（只試車，不 commit）：不佔用開發分支，停在要試的提交上。試車時一定已有草稿 PR（沒有相依的是那張 PR；有相依的是最後一張 Plan 的 PR，要等上游合進 `dev` 的除外（elf-team-rule 規則 17 (6)）；hotfix 是對 `release` 的草稿 PR）：先 `git fetch origin pull/<PR>/head`，用 `git rev-parse FETCH_HEAD` 讀出提交 SHA，核對等於交接附的 SHA，再建：
       ```bash
       orca worktree create --repo path:<主倉庫路徑> --name e-<單號>-trial-pr<PR> \
         --branch test/e-<單號>-trial-pr<PR> --base-branch <PR 提交的 SHA> \
         --setup <inherit|skip> --no-parent --json
       git -C <path> switch --detach
       git -C <path> branch -D test/e-<單號>-trial-pr<PR>
       ```
       Orca 一定要建一條分支，所以建好就切成 detached、刪掉這條沒有提交過的暫時分支，MUST NOT 推送它；刪之前確認 `git -C <path> rev-parse HEAD` 等於 PR 提交的 SHA。不帶 `--linear-issue`：該單已經連在實作者的 worktree。目錄名稱留著 `e-<單號>`，發版後 `release-cleanup` 依目錄名稱找得到它。有新提交要重做試車時，再 fetch 一次並 `git -C <path> switch --detach <新 SHA>`，不另開一個。切成 detached 之後，`orca worktree list --json` 的 `branch` 仍會顯示已刪掉的暫時分支，實際狀態看 `git worktree list`。
   - **沒有 Orca 的電腦**：`git worktree add <repo 外同層的路徑> -b <分支名稱> origin/dev`（hotfix 用 `origin/release`；要用到上游程式的 Plan 把最後一個參數換成直接上游交付的完整 SHA）；試車員用 `git worktree add --detach <repo 外同層的路徑> <要試的提交 SHA>`。

   建好後用 `EnterWorktree` 的 `path` 參數切進去，讓 session 的工作目錄跟著過去；沒有 `path` 參數的版本改用 `cd`（兩者的限制見「待確認」）。同一個 Spec 的每張 Plan 各自一個 worktree；狀態檔照第 7 項。
   為什麼：worktree 散在兩種地方時，要找、要清都得看兩個地方；Orca 介面手動建的工作區分支名稱不符合規則 10。實測（Orca 1.4.313）：上面的指令照 `--branch` 命名分支、`head` 等於 `--base-branch` 的 SHA、沒有設定上游，`--base-branch` 也接受本機分支名稱；`--linear-issue` 建立時就連好單，`orca worktree set --linear-issue` 可以清掉再重連，不會改動 Linear 那張單；`orca worktree rm --worktree path:<路徑> --delete-branch` 能清掉。實測（Orca 1.4.315）：`orca project setup-update --setup <id> --worktree-base-path .orca/worktrees` 之後，新 worktree 建在 `<repo>/.orca/worktrees/<repo 名稱>/<名稱>`（全域開著「每個專案一個資料夾」時多一層 repo 名稱），專案設定優先於全域；改設定前建的 worktree 留在原位；`.gitignore` 沒有 `.orca/` 時主工作樹會出現未追蹤的 `.orca/`。
5. 跑基線測試，在 Plan 留言：分支名稱、worktree 路徑、基線測試結果（提交 SHA、通過／失敗／跳過數、行涵蓋率），這就是步驟 6 測試報告的「修改前」。基線不乾淨就停下來問使用者。
6. **Orca 連單**：worktree 一律照第 4 項用命令列建立，**不要**在 Orca 的 Linear 任務列表按 Use 建立，也不要在 Orca 介面手動新增工作區：兩者的分支名稱都不受第 2 項控制。用 `orca worktree create` 建的，由 `--linear-issue` 連 **Plan**（只寫 Orca 本機資料，不會改動 Linear 的單）：建好後 MUST 用 `orca worktree list --json` 確認它的 `linkedLinearIssue` 是本 Plan；不是或空白時，執行 `orca worktree set --worktree path:<路徑> --linear-issue E-<Plan 編號>` 再確認一次，還是不對就請使用者在 Edit Worktree Details 貼 Plan 網址。用 `git worktree add` 建的，建立後提醒使用者在 Orca：讓該 worktree 顯示在側邊欄；在 Edit Worktree Details 的 issue 欄位貼上 **Plan** 單網址。兩種都只連 Plan，一個工作區只連一張單。
7. **狀態檔**（給階段 Guard。只有 Spec／Plan 要建，單一開發工作單與 hotfix 不建）：在 worktree 建 `docs/superpowers/state/E-<Spec 編號>.yaml`，內容三行 `ticket: E-<Spec 編號>`、`phase: plan`、`plan: E-<Plan 編號>`（UTF-8、LF），以 `docs(E-<Plan 編號>): 加入狀態檔` commit 進本分支；第 4 項「接回既有分支」的分支上已有對得到原 Plan 的狀態檔時，不再建第二次；合進 `dev` 後留著當紀錄，不刪。第 1 種 repo 送原作者的 `pr/` 分支不 cherry-pick 這個 commit（規則 12）。`phase` 之後不更新，在哪一步一律看 Linear。Guard 依分支名稱找狀態檔，認得哪些分支格式見 elf-team-rules 的 `docs/superpowers/guard.md`。同一個 Spec 底下第二張以後的 Plan，另建 `docs/superpowers/state/E-<Plan 編號>.yaml`，內容三行 `ticket: E-<Spec 編號>`、`phase: plan`、`plan: E-<Plan 編號>`，不改第一張 Plan 用的 `E-<Spec 編號>.yaml`：Guard 先讀與分支編號同名的狀態檔，改了第一張的 `plan:`，第一張 Plan 的分支就不再受 Guard 保護。沒有 Spec 的 Plan 建 `docs/superpowers/state/E-<Plan 編號>.yaml`，三行 `ticket: E-<Plan 編號>`、`phase: plan`、`plan: E-<Plan 編號>`；不建的話 Guard 對不到狀態檔、一律放行，這張 Plan 就沒有保護。狀態檔建立時計畫已經核准，所以 Guard 的實際作用是在那之後：Plan 留言「計畫已修改 vN」或「核准撤回」、憑證被 `revoke` 之後，Guard 會重新擋住 `docs/superpowers/` 以外的寫入。
