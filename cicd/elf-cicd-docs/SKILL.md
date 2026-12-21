---
name: elf-cicd-docs
description: 當自有專案導入 VitePress 技術文件、設定隨發版發布文件的 GitHub Actions，或排查公開與內部文件站未更新時使用。
metadata:
  version: 1.1.0
  owner: Elf Express
---

# 自有專案技術文件發布

## 何時使用

公開專案發布到 GitHub Pages，私有專案發布到內部文件站。共用 workflow 依 repo 可見性選擇目標。工具版本依 elf-stack 3.1、3.2，Actions 引用依 elf-stack 3.5。

## 固定規則

1. MUST 照抄 [caller](templates/docs.yml)，只替換專案代號及顯示名稱。保留 `@release`，權限只有 `contents: write` 和 `pages: write`，分別供推送與要求建置使用。只傳 `DOCS_INTERNAL_DOMAINS`，MUST NOT 使用 `secrets: inherit`，避免共用流程取得其他憑證。
2. MUST NOT 改用個人 PAT 或新增建置 secret。`GITHUB_TOKEN` 推送 `gh-pages` 不會觸發 Pages 建置，共用 workflow 會呼叫 `POST /repos/{owner}/{repo}/pages/builds` 並等到 `built`。網站未更新時先查 Pages 是否啟用及來源，修好後重跑原 tag 補建。
3. MUST 在專案的 `docs/` 自備 `package.json`、`pnpm-workspace.yaml`，並產生及提交 `docs/pnpm-lock.yaml`。CI 用 frozen lockfile 安裝，不能依賴根目錄的套件或鎖檔。
4. 公開文件 MUST NOT 寫入內部主機名稱、IP、內部網址或帳號，因為原始碼與產物都能被下載。改用可公開的虛構範例，範例位址逐行列進 `docs/leak-allowlist.txt`，只列精確字串。掃描命中時先移除敏感資料，經審查後發下一個版本。
5. MUST 依程式碼撰寫概述、架構、開發與執行、部署、設定與 API。AI 初稿須經 PR 由人核對正確性與敏感資訊後才能進 `dev`，掃描無法辨識所有機密。
6. MUST 保留本機搜尋並將圖片、字型及腳本放在站內，避免內網讀者無法連外時失去內容或搜尋功能。搜尋的切詞檔 `docs/.vitepress/search-tokenize.mts` 不可刪，其中的函式不可引用外部變數：VitePress 會把函式轉成文字送到瀏覽器，外部變數到了瀏覽器就不存在，搜尋句中的中文詞會壞掉。
7. 專案建置 MUST NOT 依賴 secret、內網或自架 runner 上的檔案。只有 GitHub 託管的 `build` job 執行專案程式，它只有 `contents: read`，拿不到 secret 或內部站文件根目錄 `DOCS_ROOT`。發布 job 下載建置產物，不執行專案程式。公開站的 `public` 使用 GitHub 託管的 runner，私有站的 `internal` 使用自架的 `docs` runner。
8. 每次 `git push` MUST 最多推送 3 個 tag，超過就分批推送，否則不會觸發 tag 發布。建置產物只保留 3 天，過期後只重跑失敗的發布 job 會找不到產物，MUST 重跑全部 job 或用 `workflow_dispatch` 指定原 tag 重新建置。

## 前置條件

導入前專案 MUST 已有 `dev`、`release` 分支與 `BRANCHING.md`。缺任一個就先停下，依團隊分支規範（`elf-team-rule`）補好再導入；補好之前不執行導入（包含複製範本）；仍要先把 caller、容器指令與完整步驟給使用者，並註明補好分支後才能執行。沒有 `release` 時，共用 workflow 的 `check` 會因為取不到 `origin/release` 而失敗，所以推了 tag 也不會發布文件。

## 標準範本

在專案根目錄將 `SKILL_DIR` 設為已安裝的 `elf-cicd-docs` 目錄。以下適用全新導入，已有文件或 workflow 時逐檔比對合併，保留原內容。

```sh
(
  set -eu
  test -d "${SKILL_DIR:?}/templates/docs"
  test ! -e docs
  test ! -e .github/workflows/docs.yml
  mkdir -p .github/workflows
  cp "$SKILL_DIR/templates/docs.yml" .github/workflows/docs.yml
  cp -R "$SKILL_DIR/templates/docs" docs
  mv docs/package.docs.json docs/package.json
)
```

將 caller 的 `project` 換成唯一代號，`name` 填單行顯示名稱，同步替換 `docs/.vitepress/config.mts` 的 `PROJECT_NAME`。

- `project` 只用小寫英數字，以單一連字號分隔：把 repo 名轉成小寫，`.`、`_` 等其他字元換成連字號（`ELF.Sample` 為 `elf-sample`），內部站內不可與其他專案重複。
- 公開站網址由 repo 名決定：`https://elf-express.github.io/<repo>/`。
- 內部站網址由 `project` 決定：`<站台網址>/<project>/<版本>/`，有穩定版後才有 `latest/`（共用 workflow 以 `project` 當內部站根目錄下的資料夾與網址路徑）。定下 `project` 時 MUST 向使用者說明這一點。WHY：`project` 就是網址的一段，之後改名等於換網址；舊網址不會轉址，會停在舊版，入口首頁也會同時列出新舊兩個專案，要請管理員移除舊的，所以改名前要先確認。
- `<站台網址>` 向管理員取得。

依 elf-stack 在容器內執行下列指令（Node 版本讀 `docs/.nvmrc`，pnpm 版本讀 `docs/package.json` 的 `packageManager`，store 放容器內 `/tmp`，不會寫進專案）。第一次安裝產生 lockfile，第二次用 frozen lockfile 驗證它，最後建置。

```sh
docker run --rm -v "$PWD":/w -w /w -e PNPM_CONFIG_STORE_DIR=/tmp/pnpm-store \
  "node:$(cat docs/.nvmrc)-alpine" sh -euc '
  npm install -g "$(node -p "require(\"./docs/package.json\").packageManager")" >/dev/null
  pnpm --dir docs install
  pnpm --dir docs install --frozen-lockfile
  pnpm --dir docs exec vitepress build'
```

將產生的 lockfile 和樣板一起提交。提交前 `git status --porcelain -uall` 不得出現 `.pnpm-store/`、`node_modules/`、`.vitepress/dist/`，否則先修 `.gitignore` 再提交。容器產生的檔案在 Linux 主機上的擁有者見「待確認」。

### 推送前檢查

1. 上面的容器建置 exit 0。
2. 公開專案先用團隊 repo 的 `cli.cjs leak-scan` 掃一次私有 IP（`TEAM_RULES` 為團隊 repo 的本機 clone，已 checkout 到要用的 `release`）。真實內部網域只有 CI 的 secret 掃得到，這裡用虛構網域，只檢查私有 IP 與允許清單；容器內專案與腳本都以唯讀掛載。命中時 exit 非 0，先移除內容，重新執行上面的容器建置，再重掃（掃描也會掃 `dist`）。

   與 CI 一致，只掃 `docs` 目錄，產品原始碼不在範圍內。

   ```sh
   docker run --rm -v "$PWD":/src:ro -v "${TEAM_RULES:?}/scripts/docs-publish":/scan:ro -w /src \
     -e DOCS_INTERNAL_DOMAINS=docs-probe.invalid \
     "node:$(cat docs/.nvmrc)-alpine" \
     node /scan/cli.cjs leak-scan --src docs --dist docs/.vitepress/dist --allowlist docs/leak-allowlist.txt
   ```

3. 用容器預覽建置結果。`node_modules` 是在 Linux 容器裡裝的，原生套件與 macOS、Windows 主機不同，所以預覽也在容器內跑，不用主機的 pnpm。用瀏覽器開 `http://127.0.0.1:4173/`，在開發工具封鎖外部網域（或斷網）後瀏覽，並搜尋一個句中的中文詞，確認有結果。按 Ctrl+C 結束。

   ```sh
   docker run --rm --init -p 127.0.0.1:4173:4173 -v "$PWD":/w -w /w "node:$(cat docs/.nvmrc)-alpine" node docs/node_modules/vitepress/bin/vitepress.js preview docs --host 0.0.0.0
   ```

### 公開專案人工步驟

1. 確認 repo 可使用組織 secret `DOCS_INTERNAL_DOMAINS`（內部網域以半形逗號或空白分隔；每項是 ASCII 主機名稱，例如 `corp.example`，只含英文字母（大小寫皆可）、數字、`-` 與半形點，每一段不以 `-` 開頭或結尾、不可有連續的點；不加 `https://`、`*.`、引號、結尾點或全形標點），未設定會阻擋發布；格式不合也會擋下發布，並印「DOCS_INTERNAL_DOMAINS 格式不合法，公開文件不發布」。依發版流程逐步取得 Eddie 確認後，在 release 上建立並推送第一個符合規則的 tag。workflow 建出 `gh-pages`，首次預期僅有「Pages 尚未啟用」警告。
2. 到 Settings → Pages 啟用 Pages，來源選 Deploy from a branch、`gh-pages`、`/ (root)`。
3. 到 Actions 選 Publish documentation，用 `workflow_dispatch` 填入同一個 tag 重跑。即使文件沒有差異也會補建。
4. 確認 `gh-pages` 不設分支保護，以免後續推送被拒。
5. 首個穩定版上線後在 About 的 Website 填入 `https://elf-express.github.io/<repo>/latest/`。若只有預發布版，先連到 `https://elf-express.github.io/<repo>/<tag>/`，穩定版上線後同步更新 About 和 README。

### 私有專案人工步驟

1. 管理員 MUST 只把信任所有寫入者的 repo 加入 `docs` runner group，並在 group 限定只有 `elf-express/elf-team-rules/.github/workflows/docs-publish.yml@refs/heads/release` 能使用。若組織方案不支援此限定，已知限制是 group 內任一 repo 的 workflow 編輯者都能直接使用這台 runner。確認可用 runner 同時具備 `self-hosted`、`docs` 標籤，且環境變數 `DOCS_ROOT` 已指向內部站根目錄。
2. 向管理員詢問內部站的站台網址，首個穩定版上線後在 About 的 Website 填入 `<站台網址>/<project>/latest/`。若只有預發布版，先連到 `<站台網址>/<project>/<tag>/`，穩定版上線後同步更新 About 和 README。
3. 私有專案不做洩漏掃描，但 caller 寫法與公開專案相同，仍照範本傳 `DOCS_INTERNAL_DOMAINS`，不改寫成沒有 secret 的版本；repo 之後改成公開時就會用到。

### 內部站專案歸屬

`project` 歸第一個發布它的 repo，依 `projects.json` 的 `repositoryId` 辨識。其他 repo 使用相同代號會被拒絕。要移轉代號或原 repo 已重建，須先由管理員確認可移除舊站，執行 `remove-project` 移除專案與歸屬，再由新 repo 發布。

舊專案沒有歸屬時，由管理員查原發布 run 確認所屬 repo，再用 `gh api repos/<repo> --jq .id` 取得 `repositoryId`（`<repo>` 含組織與 repo 名）。無法確認就不補登，維持拒絕發布。`claim-project` 不能覆寫現有歸屬，補登後不可再用會清掉歸屬的舊流程發布。

管理員在發布主機設定 `DOCS_ROOT`、`TEAM_RULES`（受信任的團隊 release checkout）及 `PROJECT`（代號），依目的擇一執行，與發布共用同一把檔案鎖。

移轉或重建時移除舊專案

```sh
flock -w 600 "${DOCS_ROOT:?}/.lock" node "${TEAM_RULES:?}/scripts/docs-publish/cli.cjs" remove-project \
  --root "$DOCS_ROOT" --project "${PROJECT:?}"
```

只補登舊專案時，先將查證過的數字 ID 設為 `REPOSITORY_ID`

```sh
flock -w 600 "${DOCS_ROOT:?}/.lock" node "${TEAM_RULES:?}/scripts/docs-publish/cli.cjs" claim-project \
  --root "$DOCS_ROOT" --project "${PROJECT:?}" --repository-id "${REPOSITORY_ID:?}"
```

### README 連結

所有專案都在 README 放入同一個文件連結（與 About 相同），依下表處理：

| 情況 | README 寫法 |
| -- | -- |
| 第一版就是穩定版 | 先寫 `latest/`，註明發版後生效 |
| 只有預發布版 | 先連該版，穩定版上線後改成 `latest/` |
| 內部站網址不知道 | 向管理員詢問；不猜、不留假連結，也不把內部站網址寫進公開 repo |

### 發布後檢查

這幾項要等第一個 tag 發布成功才能做，推送前做不到。交付導入步驟時 MUST 把「推送前檢查」與「發布後檢查」兩組分開列出，避免把還沒驗過的項目當成已完成。

1. 網站：開啟該版網址。公開站回應 200；內部站登入後能瀏覽，未登入會被擋下。
2. 版本選單：從巢狀頁切換版本能回到該版首頁，預發布及目前版本有標示。
3. Pages 建置（只限公開專案）：比對方式見「檢查清單」。
4. README 與 About 的連結都能開到文件站。

## 禁止簡化

- 不可因趕時間改指 `@dev`、擴大 secrets 或換用 PAT。比對 `templates/docs.yml` 與團隊 repo 的 `.github/workflows/docs-publish.yml` 即可核對傳入權限及建置流程。
- 不可把真實內網資料加入允許清單或移動原 tag。重跑只適用於與 tag 內容無關的失敗，原始碼修正需發新版。

## 檢查清單

推送前（前面「推送前檢查」的三項也要做完，第 2 項限公開專案）：

- [ ] 五章已人工核對，已提交 docs 的 lockfile，未提交建置產物。
- [ ] 禁止連外後仍能瀏覽及搜尋。

發布後（要有已發布的網站才能查，公開站另需 Pages 建置，推送前做不到）：

- [ ] README 與 About 已連結；網站可開啟，從巢狀頁切換版本能回到該版首頁，預發布及目前版本有標示。
- [ ] 公開站先執行 `git fetch origin gh-pages` 與 `git fetch origin release`。確認建置 commit 等於 `origin/gh-pages` HEAD 且不同於 `origin/release` HEAD，release 沒有 `versions.json`。
- [ ] 站台回應 HTTP 200，下載的 `versions.json` 與 `git show origin/gh-pages:versions.json` 逐位元組相同。手動補建及下一次自動發布都要等 CDN 更新後重試比對。

## 常見錯誤

- API 回應 201 只表示受理。來源不符、建置被拒、建置失敗或逾時時，依 Actions 記錄排查 Pages 設定及權限。
- 本機沒有 `versions.json` 時選單會隱藏。已發布站點則檢查 `DOCS_BASE` 是否指到該版本根目錄。
- Dependabot 不屬於導入項目：caller 用 `@release`，沒有要更新的 SHA。專案自己的 Dependabot 設定照 elf-stack 規則 11。
- 看到「DOCS_INTERNAL_DOMAINS 格式不合法，公開文件不發布」時，檢查組織 secret `DOCS_INTERNAL_DOMAINS`；Actions 記錄不會印出原值。每項要是 ASCII 主機名稱（例如 `corp.example`），只含英文字母（大小寫皆可）、數字、`-` 與半形點，用半形逗號或空白分隔；不能有 `https://`、`*.`、引號、結尾點或全形標點，每一段不以 `-` 開頭或結尾，也不可有連續的點。修正 secret 後重跑，仍失敗就依這些限制逐項檢查。

## 待確認

首次接入時向管理員確認內部站網址、runner group 存取及組織 secret 的可用範圍。實站建置來源與權限不足時的行為須以測試 repo 驗證。容器產生的檔案在 Linux 主機上的擁有者還沒驗過。
