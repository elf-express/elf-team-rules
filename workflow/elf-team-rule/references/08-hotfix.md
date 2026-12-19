# 規則 25、26：hotfix 與合回 dev

（原文自 `SKILL.md` 搬出，規則編號不變；文中提到的其他規則對照 `SKILL.md` 同編號、同名標題，「待確認」對照 `references/open-items.md` 同編號。）

25. 正式版要緊急修正、而 `dev` 上有未測完的內容時，MUST 走 hotfix（第 1、2、3 種皆同）：
    - 誰做（Eddie 2026-12-17 決定，Linear《流程：暗線》）：「錯誤調查」機器人開單，「修復審計員」審，修復組的「實作者」修；PR 審查由「修復 PR 審查」做。這些機器人不在 `orca bot list` 時，照 `workflow__elf-linear-superspec` 的 `references/orca-roles.md` 開頭的做法，先請文件維護出卡建立。
    - 從 `origin/release` 開出 `hotfix/e-<編號>-<英文短名>`（`git switch -c hotfix/e-<編號>-<短名> origin/release`），在上面修改、測試、推送。
    - 推送後 MUST 對 `release` 開一個 **draft PR**（`gh pr create --draft --base release --head hotfix/e-<編號>-<短名>`，標題註明「供 PR 審查與 CI，不要合併」），每一個 hotfix 都開，CI 已有 `hotfix/**` 觸發、或 repo 沒有任何 workflow 時也一樣（Eddie 2026-12-16 決定；原本只在 CI 沒有 `hotfix/**` 觸發時才開）。它有兩個用途：PR 審查在這個 PR 上做（`workflow__elf-linear-superspec` 步驟 5-1；PR 審查不可用時停下來告訴 Eddie，不自審、不派人代審），以及讓 `pull_request` 觸發的 CI 在該提交上執行。PR 審查不審草稿 PR 的 repo（例：elf-team-rules 的 `claude-review.yml` 會跳過草稿 PR），負責這張 hotfix 的 session 可以把它轉成 ready（`gh pr ready`）讓 PR 審查跑（Eddie 2026-12-16 決定）；轉成 ready 只是為了審查，不代表可以合併。任何人 MUST NOT 用 GitHub 的合併功能合併這個 PR，草稿或 ready 都一樣：`release` 仍只用下面的快轉更新，快轉後 GitHub 會自動把這個 PR 標成已合併；放棄發佈時關閉它。
    - CI MUST 在該提交上執行：依 `elf-cicd-*`，CI 在 push `hotfix/**` 時就會觸發；還沒加這個觸發的 repo 靠上面的 draft PR 觸發。開了 draft PR 仍沒有任何 check run（例如 workflow 的 `pull_request` 只篩 `main`、`dev`）→ 視為 CI 不合規（規則 29）：回報並建議用 `chore/` 修正觸發條件；這次要發佈，比照「專案沒有 CI」需要使用者明確同意例外（規則 28）。
      為什麼：`release` 只能快轉到 CI 通過的提交（規則 28）；舊版 `elf-cicd-*` 的 CI 只在 push `dev`／`release` 與 `pull_request` 時觸發，hotfix 分支單純推送不會有任何 check run。
      為什麼（每個 hotfix 都開）：PR 審查是必經的一關，又不能自審或派人代審；hotfix 不開對 `dev` 的 PR，沒有這個 draft PR 就沒有東西可審。用 GitHub 合併會產生合併提交，`release` 就不再是快轉來的（規則 8、20）。
    - 發佈順序：PR 審查複審通過 → 直接通知發版審查出發版卡（hotfix 沒有合併卡，一次 hotfix 只出一張發版卡）→ 發版審查在卡上列出 `git log --oneline origin/release..origin/hotfix/<名>`、該提交的 check runs（依規則 28 判斷）與 draft PR 上 PR 審查的結果（沒有未解決的 Critical、Important 才可發佈，Minor 不擋；PR 審查沒有回應時照上面停下來告訴 Eddie，不當成通過）→ Eddie 在卡上選「發版」、發版審查留下記錄（規則 39）後，才由規則 39 決定的執行者 `git fetch origin && git switch release && git merge --ff-only origin/release && git merge --ff-only origin/hotfix/<名> && git push origin release`（先把本機 `release` 更新到最新，`release` 被別人動過時第二個快轉才會在本機失敗，而不是到 push 才被拒）。
    - 之後由發版審查依規則 26 把 `release` 合回 `dev`。
    - 快轉失敗（開出 hotfix 後 `release` 又被更新）→ 依規則 13 停下回報；使用者同意後在 hotfix 分支上 `git merge --no-edit origin/release`、測試、`git push`，讓 CI 在新提交上執行，再依規則 28 重新判斷後發佈。
    為什麼：從 `dev` 發佈會連同未測完的內容一起出去；從 `origin/release` 開出，修正的基礎就是使用者正在用的版本，`release` 仍然只快轉。
26. hotfix 發佈後 MUST 立刻把 `release` 合回 `dev`：先 `git fetch origin && git switch dev && git merge --ff-only origin/dev` 把本機 `dev` 更新到最新，並確認 `git log --oneline origin/dev..dev` 是空的（快轉失敗或有輸出，代表本機 `dev` 有沒推的提交，依規則 13 停下；使用者要保留那些提交時，改用 `git switch --detach origin/dev && git merge --no-edit origin/release && git push origin HEAD:dev`），再 `git merge --no-edit origin/release`，沒有衝突時由發版審計員在 Eddie「允許發版」後直接 `git push origin dev`（規則 9 的例外；AI 角色推 `dev` 只有這一種與規則 18 的上游同步，規則 39；repo 的 AGENTS.md 規定 AI 不推 `dev` 時，這一步由 Eddie 推送，見規則 39）；有衝突先 `git merge --abort`，依規則 13 停下回報，使用者同意後從 `origin/dev` 開出 `merge/conflict-<YYYYMMDD>` 處理、經 PR 合回 `dev`（依規則 18 用 merge commit）。第 3 種在 `release` 快轉後就可以把 `main` 從 `release` 快轉，不必等合回完成；第 1 種發佈後提醒使用者下游第 2 種可同步，修正也可依 `pr/` 流程送原作者；第 2 種只在自己的 repo 修，不回饋。hotfix 分支不由實作者刪除：該單已完成、發版證據齊全後，由清理實作者依規則 19 清理。
    為什麼：不合回 `dev`，下一次 `dev → release` 會無法快轉，修正也會在下一版消失。
    為什麼（由發版審計員推 `dev`）：合回是發版的一部分，授權來自同一則「允許發版」；其他 AI 角色推 `dev` 會繞過 PR 審查，所以規則 39 把這一步與規則 18 的上游同步以外的 `dev` 推送都禁止（E-391，Eddie 2026-10-25 決定；規則 18 的例外 2026-10-28 追加）。
