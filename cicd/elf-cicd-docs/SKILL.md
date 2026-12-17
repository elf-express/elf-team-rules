---
name: elf-cicd-docs
description: 當自有專案導入 VitePress 技術文件、設定隨發版發布文件的 GitHub Actions，或排查公開與內部文件站未更新時使用。
metadata:
  version: 1.0.0
  owner: Elf Express
---

# 自有專案技術文件發布

## 何時使用

公開專案發布到 GitHub Pages，私有專案發布到內部文件站。共用 workflow 依 repo 可見性選擇目標。工具版本依 elf-stack 3.1，Actions 引用依 elf-stack 3.5。

## 固定規則

1. MUST 照抄 [caller](templates/docs.yml)，只替換專案代號及顯示名稱。保留 `@release`，權限只有 `contents: write` 和 `pages: write`，分別供推送與要求建置使用。只傳 `DOCS_INTERNAL_DOMAINS`，MUST NOT 使用 `secrets: inherit`，避免共用流程取得其他憑證。
2. MUST NOT 改用個人 PAT 或新增建置 secret。`GITHUB_TOKEN` 推送 `gh-pages` 不會觸發 Pages 建置，共用 workflow 會呼叫 `POST /repos/{owner}/{repo}/pages/builds` 並等到 `built`。網站未更新時先查 Pages 是否啟用及來源，修好後重跑原 tag 補建。
3. MUST 在專案的 `docs/` 自備 `package.json`、`pnpm-workspace.yaml`，並產生及提交 `docs/pnpm-lock.yaml`。CI 用 frozen lockfile 安裝，不能依賴根目錄的套件或鎖檔。
4. 公開文件 MUST NOT 寫入內部主機名稱、IP、內部網址或帳號，因為原始碼與產物都能被下載。改用可公開的虛構範例，範例位址逐行列進 `docs/leak-allowlist.txt`，只列精確字串。掃描命中時先移除敏感資料，經審查後發下一個版本。
5. MUST 依程式碼撰寫概述、架構、開發與執行、部署、設定與 API。AI 初稿須經 PR 由人核對正確性與敏感資訊後才能進 `dev`，掃描無法辨識所有機密。
6. MUST 保留本機搜尋並將圖片、字型及腳本放在站內，避免內網讀者無法連外時失去內容或搜尋功能。

## 標準範本

在專案根目錄將 `SKILL_DIR` 設為已安裝的 `cicd__elf-cicd-docs` 目錄。以下適用全新導入，已有文件或 workflow 時逐檔比對合併，保留原內容。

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

將 caller 的 `project` 換成唯一代號（小寫英數字，以單一連字號分隔），`name` 填單行顯示名稱，同步替換 `docs/.vitepress/config.mts` 的 `PROJECT_NAME`。依 elf-stack 在容器內執行下列指令，將產生的 lockfile 和樣板一起提交。

```sh
pnpm --dir docs install
pnpm --dir docs install --frozen-lockfile
pnpm --dir docs exec vitepress build
```

### 公開專案人工步驟

1. 確認 repo 可使用組織 secret `DOCS_INTERNAL_DOMAINS`（內部網域以逗號或空白分隔），未設定會阻擋發布。依發版流程逐步取得 Eddie 確認後，在 release 上建立並推送第一個符合規則的 tag。workflow 建出 `gh-pages`，首次預期僅有「Pages 尚未啟用」警告。
2. 到 Settings → Pages 啟用 Pages，來源選 Deploy from a branch、`gh-pages`、`/ (root)`。
3. 到 Actions 選 Publish documentation，用 `workflow_dispatch` 填入同一個 tag 重跑。即使文件沒有差異也會補建。
4. 確認 `gh-pages` 不設分支保護，以免後續推送被拒。
5. 首個穩定版上線後在 About 的 Website 填入 `https://elf-express.github.io/<repo>/latest/`。若只有預發布版，先連到 `https://elf-express.github.io/<repo>/<tag>/`，穩定版上線後同步更新 About 和 README。

### 私有專案人工步驟

1. 請管理員把 repo 加入 `docs` runner group，確認可用 runner 同時具備 `self-hosted`、`docs` 標籤，且環境變數 `DOCS_ROOT` 已指向內部站根目錄。
2. 在 About 的 Website 填入管理員提供的內部文件站專案網址。

所有專案都在 README 放入同一個文件連結。

## 禁止簡化

- 不可因趕時間改指 `@dev`、擴大 secrets 或換用 PAT。比對 `templates/docs.yml` 與團隊 repo 的 `.github/workflows/docs-publish.yml` 即可核對傳入權限及建置流程。
- 不可把真實內網資料加入允許清單或移動原 tag。重跑只適用於與 tag 內容無關的失敗，原始碼修正需發新版。

## 檢查清單

- [ ] 五章已人工核對，README 與 About 已連結，已提交 docs 的 lockfile，未提交建置產物。
- [ ] 禁止連外後仍能瀏覽及搜尋。從巢狀頁切換版本能回到該版首頁，預發布及目前版本有標示。
- [ ] 公開站先執行 `git fetch origin gh-pages` 與 `git fetch origin release`。確認建置 commit 等於 `origin/gh-pages` HEAD 且不同於 `origin/release` HEAD，release 沒有 `versions.json`。
- [ ] 站台回應 HTTP 200，下載的 `versions.json` 與 `git show origin/gh-pages:versions.json` 逐位元組相同。手動補建及下一次自動發布都要等 CDN 更新後重試比對。

## 常見錯誤

- API 回應 201 只表示受理。來源不符、建置被拒、建置失敗或逾時時，依 Actions 記錄排查 Pages 設定及權限。
- 本機沒有 `versions.json` 時選單會隱藏。已發布站點則檢查 `DOCS_BASE` 是否指到該版本根目錄。

## 待確認

首次接入時向管理員確認內部站網址、runner group 存取及組織 secret 的可用範圍。實站建置來源與權限不足時的行為須以測試 repo 驗證。
