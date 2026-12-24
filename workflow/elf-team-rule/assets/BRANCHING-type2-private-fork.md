# 分支規範：本 repo 為【第 2 種：私有 fork】

> 完整規範：[分支規範：三種 repo 類型](https://linear.app/elf-express/document/分支規範三種-repo-類型貢獻型-fork私有-fork自有專案-128bf6e5e1f9)（Linear）
> 本檔只記錄這個 repo 的設定。人與 AI 動手前請先讀完本檔。

## 本 repo 資訊

| 項目                             | 值                                                |
| -------------------------------- | ------------------------------------------------- |
| 類型                             | 第 2 種：私有 fork（以第 1 種為基底，不回饋上游） |
| 上游第 1 種 repo（`upstream`） | `elf-express/{{第 1 種 repo 名稱}}`             |
| 本 repo（`origin`）            | `elf-express/{{repo 名稱}}`（私有）             |
| 部署位置                         | `{{部署到哪裡，例如主機或環境名稱}}`            |

行尾：LF，由 `.gitattributes` 規定（範本：elf-team-rule `assets/gitattributes`）

## 遠端設定

```
git remote add upstream https://github.com/elf-express/{{第 1 種 repo 名稱}}.git
git remote -v
```

## 分支用途

| 分支                      | 用途                                   | 可否提交                 | 從哪裡更新           |
| ------------------------- | -------------------------------------- | ------------------------ | -------------------- |
| `main`                  | 第 1 種 `release` 的鏡像，只用來同步 | **不提交，只快轉** | `upstream/release` |
| `dev`                   | 私有版本的整合測試                     | 只能經由開發分支合併     | `main`             |
| `feat/`、`fix/`、`docs/`、`chore/`、`test/` | 開發                                   | 可以                     | 從 `dev` 開出      |
| `release`               | 唯一的穩定版，部署用                   | **不提交，只快轉** | 測過的 `dev`（緊急修正時 `hotfix/`） |
| `hotfix/`               | 緊急修正正式版                         | 可以                     | 從 `origin/release` 開出（不是 `upstream/release`） |

開發分支命名 `<類型>/e-<編號>-<英文短名>`（類型：`feat`、`fix`、`docs`、`chore`、`test`、`hotfix`；有 Spec／Plan 用 Plan 編號，單一工作單用該單編號）。

## 常用指令

同步上游（來源是 `upstream/release`，不是 `upstream/main`）：

```
git fetch upstream
git log --oneline origin/main..upstream/release   # 先列出會帶進來的提交
git switch main
git merge --ff-only upstream/release
git push origin main
```

更新 dev（整條鏈唯一可能有衝突的地方）：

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

發佈（`dev` 測試通過後）：

Eddie 在發版選項卡選「發版」後，由 Orca 的「發版審查」（`Release review`）執行下面的指令（elf-team-rule 規則 39）。

```
git fetch origin
git log --oneline origin/release..origin/dev   # 先列出會帶進去的提交，給使用者確認
git switch release
git merge --ff-only origin/release   # 先把本機 release 更新到最新
git merge --ff-only origin/dev
git push origin release
```

緊急修正（hotfix，什麼時候走照 Linear《流程總覽》「先判斷走哪條路」第 4 列；完整步驟見 elf-team-rule `references/02-private-fork.md`）：

```
git fetch origin
git switch -c hotfix/e-<編號>-<短名> origin/release      # 我們自己的 release，不是 upstream/release
# 修改、測試、提交後 git push -u origin hotfix/e-<編號>-<短名>
gh pr create --repo elf-express/{{repo 名稱}} --draft --base release --head hotfix/e-<編號>-<短名> --title "hotfix(E-<編號>): <說明>（供 PR 審查與 CI，不要合併）" --body "E-<編號>"   # 規則 25：每個 hotfix 都開，PR 審查在這個 PR 上做；不用 GitHub 合併
git log --oneline origin/release..origin/hotfix/e-<編號>-<短名>   # 先列出會帶進去的提交，給使用者確認
gh api "repos/elf-express/{{repo 名稱}}/commits/$(git rev-parse origin/hotfix/e-<編號>-<短名>)/check-runs?filter=latest&per_page=100" --jq '.check_runs[]|"\(.status) \(.conclusion) \(.name)"'   # 全部通過才發佈（判斷方式見 elf-team-rule references/04 第 0 節）
git fetch origin && git switch release && git merge --ff-only origin/release && git merge --ff-only origin/hotfix/e-<編號>-<短名> && git push origin release   # 任何一步失敗 → 停下來回報
git fetch origin && git switch -c merge/release-<YYYYMMDD> origin/release && git push -u origin merge/release-<YYYYMMDD>   # 立刻經 PR 合回 dev；同一天已有就加 -2，不拿 release 本身當 PR 的 head
gh pr create --base dev --head merge/release-<YYYYMMDD> --title "chore: merge release back into dev (E-<編號>)" --body "E-<編號>"   # 必要檢查全過後由 Eddie 用「Create a merge commit」合併；有衝突 → 停下來回報
```

## 分支保護設定建議

建議在 GitHub 設定分支保護規則（Branch Protection Rules 或 Ruleset）：

* **`main` 與 `release`**：禁止 force push、禁止刪除、只允許維護者 push。**不要**設「必須經過 Pull Request」：這兩條分支是在本機 `merge --ff-only` 後直接 push 的，GitHub 的 PR 合併會產生新提交或新 SHA，無法快轉。
* **`dev`**：禁止 force push、禁止刪除；開發分支（`feat/*`、`fix/*`、`docs/*`、`chore/*`、`test/*`、`merge/*`）一律經 PR 合併，用 merge commit（elf-team-rule 規則 37），hotfix 發佈後的 `release` → `dev` 合回也經 PR（`merge/release-<YYYYMMDD>`）；維護者保留直接 push 權限，給沒有衝突的 `main` → `dev` 同步合併使用；`dev` 設了 required status checks 時，這個同步合併要維護者列在 bypass 名單才推得上去（2026-10-13 實測），repo 設了屬性 `has_ci=true` 或自己的必要檢查、又沒有 bypass 名單時才會被擋；目前沒有第 1、2 種 repo 是這樣，遇到時停下問 Eddie（elf-team-rule 待確認 2）。

## 禁止事項

* 不在 `main`、`release` 上提交，也不 force push。緊急修正一律走 hotfix，不直接改 `release`／`main`。
* 不在 check runs 未全部通過、或沒有 CI 且使用者未明確同意例外時快轉 `release`。
* 不把 `main` 當穩定版或部署來源；正式環境一律部署 `release`；測試環境可以部署 Eddie 指定的分支或提交，沒指定就用 `release`。
* 同步來源只能是第 1 種的 `release`，不是它的 `main` 或 `dev`。
* 不直接在 `dev` 上開發。
* 不對上游或原作者開 PR。
* `--ff-only` 失敗或合併有衝突時，停下來回報，不要自行處理。
