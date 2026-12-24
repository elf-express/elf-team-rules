# 分支規範：本 repo 為【第 1 種：貢獻型 fork】

> 完整規範：[分支規範：三種 repo 類型](https://linear.app/elf-express/document/分支規範三種-repo-類型貢獻型-fork私有-fork自有專案-128bf6e5e1f9)（Linear）
> 本檔只記錄這個 repo 的設定。人與 AI 動手前請先讀完本檔。

## 本 repo 資訊

| 項目                        | 值                                                |
| --------------------------- | ------------------------------------------------- |
| 類型                        | 第 1 種：貢獻型 fork（fork 原作者，會送 PR 回饋） |
| 原作者 repo（`upstream`） | `{{作者帳號}}/{{repo 名稱}}`                    |
| 我們的 fork（`origin`）   | `elf-express/{{repo 名稱}}`                     |
| 下游私有 fork               | `{{下游 repo，沒有就寫「無」}}`                 |
| 上游貢獻規範                | `{{CONTRIBUTING 連結，沒有就寫「無」}}`         |

上游主線：`{{原作者的主線名稱，通常是 main}}`

> 上面這一行的格式固定（`上游主線：` 加反引號包住的分支名），git-guard 依它檢查 `main` 是否等於 `upstream/<上游主線>`。

行尾：LF，由 `.gitattributes` 規定（範本：elf-team-rule `assets/gitattributes`）

## 遠端設定

```
git remote add upstream https://github.com/{{作者帳號}}/{{repo 名稱}}.git
git remote -v
```

## 分支用途

| 分支                      | 用途                               | 可否提交                 | 從哪裡更新        |
| ------------------------- | ---------------------------------- | ------------------------ | ----------------- |
| `main`                  | 原作者 `main` 的鏡像，只用來同步 | **不提交，只快轉** | `upstream/main` |
| `dev`                   | 整合測試                           | 只能經由開發分支合併     | `main`          |
| `feat/`、`fix/`、`docs/`、`chore/`、`test/` | 開發                               | 可以                     | 從 `dev` 開出   |
| `pr/xxx`                | 送給原作者的 PR，一個分支一個主題  | 可以                     | 從 `main` 開出  |
| `release`               | 唯一的穩定版，給下游私有 fork 同步 | **不提交，只快轉** | 測過的 `dev`（緊急修正時 `hotfix/`） |
| `hotfix/`               | 緊急修正正式版                     | 可以                     | 從 `origin/release` 開出 |

開發分支命名 `<類型>/e-<編號>-<英文短名>`（類型：`feat`、`fix`、`docs`、`chore`、`test`、`hotfix`；有 Spec／Plan 用 Plan 編號，單一工作單用該單編號）。

## 常用指令

同步原作者：

```
git fetch upstream
git log --oneline origin/main..upstream/main   # 先列出會帶進來的提交
git switch main
git merge --ff-only upstream/main
git push origin main
```

更新 dev：

```
git switch dev
git merge main
git push origin dev
```

開發：

```
git fetch origin
git switch -c feat/e-<編號>-<短名> origin/dev
```

發佈給下游（`dev` 測試通過後）：

Eddie 在發版選項卡選「發版」後，由 Orca 的「發版審查」（`Release review`）執行下面的指令（elf-team-rule 規則 39）。

```
git fetch origin
git log --oneline origin/release..origin/dev   # 先列出會帶進去的提交，給使用者確認
git switch release
git merge --ff-only origin/release   # 先把本機 release 更新到最新
git merge --ff-only origin/dev
git push origin release
```

緊急修正（hotfix，什麼時候走照 Linear《流程總覽》「先判斷走哪條路」第 4 列；完整步驟見 elf-team-rule `references/01-contribution-fork.md`）：

```
git fetch origin
git switch -c hotfix/e-<編號>-<短名> origin/release
# 修改、測試、提交後 git push -u origin hotfix/e-<編號>-<短名>
gh pr create --repo elf-express/{{repo 名稱}} --draft --base release --head hotfix/e-<編號>-<短名> --title "hotfix(E-<編號>): <說明>（供 PR 審查與 CI，不要合併）" --body "E-<編號>"   # 規則 25：每個 hotfix 都開，PR 審查在這個 PR 上做；不用 GitHub 合併
git log --oneline origin/release..origin/hotfix/e-<編號>-<短名>   # 先列出會帶進去的提交，給使用者確認
gh api "repos/elf-express/{{repo 名稱}}/commits/$(git rev-parse origin/hotfix/e-<編號>-<短名>)/check-runs?filter=latest&per_page=100" --jq '.check_runs[]|"\(.status) \(.conclusion) \(.name)"'   # 全部通過才發佈（判斷方式見 elf-team-rule references/04 第 0 節）
git fetch origin && git switch release && git merge --ff-only origin/release && git merge --ff-only origin/hotfix/e-<編號>-<短名> && git push origin release   # 任何一步失敗 → 停下來回報
git fetch origin && git switch -c merge/release-<YYYYMMDD> origin/release && git push -u origin merge/release-<YYYYMMDD>   # 立刻經 PR 合回 dev；同一天已有就加 -2，不拿 release 本身當 PR 的 head
gh pr create --base dev --head merge/release-<YYYYMMDD> --title "chore: merge release back into dev (E-<編號>)" --body "E-<編號>"   # 必要檢查全過後由 Eddie 用「Create a merge commit」合併；有衝突 → 停下來回報
```

發佈後提醒使用者：下游私有 fork 可以同步了。

送 PR 給原作者：

```
git switch -c pr/<短名> main
git cherry-pick -x <該主題的提交>       # 清單先給使用者確認；不 cherry-pick 合併提交
git push -u origin pr/<短名>
gh pr create --repo {{作者帳號}}/{{repo 名稱}} --base main --head elf-express:pr/<短名>   # 使用者明確同意後才執行
```

## 分支保護設定建議

建議在 GitHub 設定分支保護規則（Branch Protection Rules 或 Ruleset）：

* **`main` 與 `release`**：禁止 force push、禁止刪除、只允許維護者 push。**不要**設「必須經過 Pull Request」：這兩條分支是在本機 `merge --ff-only` 後直接 push 的，GitHub 的 PR 合併會產生新提交或新 SHA，無法快轉。
* **`dev`**：禁止 force push、禁止刪除；開發分支（`feat/*`、`fix/*`、`docs/*`、`chore/*`、`test/*`、`merge/*`）一律經 PR 合併，用 merge commit（elf-team-rule 規則 37），hotfix 發佈後的 `release` → `dev` 合回也經 PR（`merge/release-<YYYYMMDD>`）；維護者保留直接 push 權限，給沒有衝突的 `main` → `dev` 同步合併使用；`dev` 設了 required status checks 時，這個同步合併要維護者列在 bypass 名單才推得上去（2026-10-13 實測），repo 設了屬性 `has_ci=true` 或自己的必要檢查、又沒有 bypass 名單時才會被擋；目前沒有第 1、2 種 repo 是這樣，遇到時停下問 Eddie（elf-team-rule 待確認 2）。

## 禁止事項

* 不在 `main`、`release` 上提交，也不 force push。緊急修正一律走 hotfix，不直接改 `release`／`main`。
* 不在 check runs 未全部通過、或沒有 CI 且使用者未明確同意例外時快轉 `release`。
* 不把 `main` 當穩定版或部署來源。
* 不直接在 `dev` 上開發。
* 不從 `dev` 或開發分支直接對原作者開 PR；一個 `pr/` 分支只放一個主題。
* 未經使用者明確同意，不對原作者的 repo 開 PR、留言或推送任何東西。
* `--ff-only` 失敗、合併或 cherry-pick 有衝突時，停下來回報，不要自行處理。
