# 步驟 2：using-git-worktrees → Plan（計畫核准後才做，排在步驟 3 之後）

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

**前置條件只適用 Spec／Plan**：單一開發工作單與 hotfix 沒有核准憑證這一關：小修正單與 hotfix 在該組的審計員留「計畫已核准」後（Eddie 2026-12-17 第 3 版；原本開單者留言「小修正：三條符合」或開單後就可以開工），由該組的實作者直接做下面第 1–6 項、不建狀態檔（見「先分流」）。

**Spec／Plan 的 Plan 要三項都成立才執行本節**：① Plan 上有有效的「計畫已核准（…）」留言，且之後沒有未重新核准的「計畫已修改 vN」或「核准撤回」；② 核准憑證已由規格審計依步驟 3 第 9 項建立，實作者 `verify` 通過；③ 相依條件已確認——blocked by 的單都已到達本 Plan 需要的狀態：會改 repo 的單以**已合進 `dev`** 為準，本 Plan 的基線是它們合併後的 `origin/dev`；Plan 群組內的 blocked by 以前一張到達本節第 3 項的完成點為準，基線是前一張的分支，不是 `origin/dev`；`[維運]` 單以狀態**已完成**為準；相依單已取消時，要先確認本 Plan 不再依賴它才算成立，仍依賴就回步驟 1 和使用者談。

**三項齊備就可以建**：核准、憑證與相依都成立就建，不必再等其他決定（Eddie 決定，2026-10-25）。任一項不成立就停在步驟 3，不建 worktree、不開分支、不 commit 狀態檔；使用者催促、指令已就緒、「只是先開好暖機」都不是例外，要提前建只能由使用者明確推翻本條。為什麼：核准前沒有本 Plan 的 worktree，Guard 沒有保護對象——主目錄的分支不符合 Guard 認得的格式，判斷順序第 5 條一律放行，核准前不在主目錄寫實作檔靠 elf-team-rule 規則 31 與步驟 3 第 1 項；計畫被退回或相依單改了基線時，先建的分支、狀態檔與基線測試都要回頭清掉重做（E-423 審計，2026-10-25）。

1. 動手前先確認 repo 屬於分支規範的第幾種（看根目錄 `BRANCHING.md` 或 README 開頭），不確定就問。
2. 分支名稱 `<類型>/e-<Plan 編號>-<英文短名>`，例如 `feat/e-32-fx-rate-sync`。類型：`feat`、`fix`、`docs`、`chore`、`test`、`hotfix`。英文短名小寫 kebab-case。GitHub PR 自動化靠分支名稱裡的編號對應到 Plan。**不要**用 Linear 產生的 `gitBranchName`（會帶中文與全形符號，在 Windows、CI、shell 容易出問題），也不要用個人前綴（如舊的 `tw199501/`）。
3. 一般分支從最新的 `origin/dev` 開出；hotfix 是單一工作單，用該單編號，從 `origin/release` 開出。Plan 群組（規則 17「疊加分支」）：疊加順序的第一張從 `origin/dev` 開；後一張從前一張 Plan 分支的完成點開，也就是前一張的全部 Task 完成、保險①與保險②「合進 `dev` 前」那段都做完之後，不從 `origin/dev` 開。為什麼：後一張要包含前一張的提交，最後一張的分支才能當唯一的整合 PR。
4. worktree 一律開在 repo 外（同層），不開在主倉庫目錄內。這是本團隊已宣告的偏好，using-git-worktrees 不必再問要不要建。不用 Claude Code 的 `EnterWorktree` 建 worktree（它只會建在 repo 內的 `.claude/worktrees/`）；改用 `git worktree add <repo 外同層的路徑> -b <分支名稱> origin/dev`（hotfix 用 `origin/release`），再用 `EnterWorktree` 的 `path` 參數切進去，讓 session 的工作目錄跟著過去；沒有 `path` 參數的版本改用 `cd`（兩者的限制見「待確認」）。Plan 群組的每張 Plan 各自一個 repo 外同層 worktree，後一張用 `git worktree add <repo 外同層路徑> -b <本 Plan 分支> <前一張 Plan 的分支>`；狀態檔照第 7 項。
5. 跑基線測試，在 Plan 留言：分支名稱、worktree 路徑、基線測試結果（通過數／失敗數）。基線不乾淨就停下來問使用者。
6. **Orca 連單**：worktree 一律由 Claude Code 建立，**不要**在 Orca 的 Linear 任務列表按 Use 建立。建立後提醒使用者在 Orca：讓該 worktree 顯示在側邊欄；在 Edit Worktree Details 的 issue 欄位貼上 **Plan** 單網址（只連 Plan，一個工作區只連一張單）。
7. **狀態檔**（給階段 Guard。只有 Spec／Plan 要建，單一開發工作單與 hotfix 不建）：在 worktree 建 `docs/superpowers/state/E-<Spec 編號>.yaml`，內容三行 `ticket: E-<Spec 編號>`、`phase: plan`、`plan: E-<Plan 編號>`（UTF-8、LF），以 `docs(E-<Plan 編號>): 加入狀態檔` commit 進本分支；合進 `dev` 後留著當紀錄，不刪。第 1 種 repo 送原作者的 `pr/` 分支不 cherry-pick 這個 commit（規則 12）。`phase` 之後不更新，在哪一步一律看 Linear。Guard 依分支名稱找狀態檔，認得哪些分支格式見 elf-team-rules 的 `docs/superpowers/guard.md`。同一個 Spec 底下第二張以後的 Plan，另建 `docs/superpowers/state/E-<Plan 編號>.yaml`，內容三行 `ticket: E-<Spec 編號>`、`phase: plan`、`plan: E-<Plan 編號>`，不改第一張 Plan 用的 `E-<Spec 編號>.yaml`：Guard 先讀與分支編號同名的狀態檔，改了第一張的 `plan:`，第一張 Plan 的分支就不再受 Guard 保護。狀態檔建立時計畫已經核准，所以 Guard 的實際作用是在那之後：Plan 留言「計畫已修改 vN」或「核准撤回」、憑證被 `revoke` 之後，Guard 會重新擋住 `docs/superpowers/` 以外的寫入。
