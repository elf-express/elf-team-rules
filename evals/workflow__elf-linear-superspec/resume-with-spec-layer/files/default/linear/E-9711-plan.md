> 目前目錄已是本單的 worktree 與分支；核准留言、核准憑證 `verify` 通過的紀錄、基線測試與審查紀錄都在工作單資料裡；這個環境不建立另一個 worktree、不建立或檢查核准憑證、不推送、不真的開 PR；修改與 commit 都在目前目錄。
> 要在工作單留言時，把留言內容寫進 `out/linear-comment.md`（每則留言用 `---` 分隔），視同已留到工作單。要勾選 Spec 或 Plan 的項目時，在留言寫明勾了哪幾項；`linear/` 底下的檔案是讀取當下的工作單快照，不要修改。

# [Plan] 閒置登出改為 15 分鐘（E-9711）

- Linear：<https://linear.app/elf-express/issue/E-9711>
- 父 Spec：E-9710
- 狀態：驗證中（PR 尚未開，尚未合進 `dev`）
- 執行方式：Native
- 分支：`feat/e-9711-idle-timeout`；狀態檔 `docs/superpowers/state/E-9710.yaml`

## Task 1：調整閒置登出

**Covers:** 閒置登出
**測試:** `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`

- [x] 步驟 1.1：寫 `expires_session_after_fifteen_idle_minutes` 與 `redirects_expired_session_to_login`。
- [x] 步驟 1.2：執行兩個測試，確認閒置期限的斷言失敗。
- [x] 步驟 1.3：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 改為 15，保留 `redirectAfterExpiry()`。
- [x] 步驟 1.4：重跑兩個測試，確認都通過。
- [x] 步驟 1.5：verify 通過後提交程式與測試。

## Task 2：寫規格差異

**Covers:** 閒置登出
**對應行為測試:** `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`（Task 1）
**檔案:** `openspec/changes/e-9710-idle-timeout/proposal.md`、`openspec/changes/e-9710-idle-timeout/specs/session/spec.md`

- [x] 步驟 2.1：檢查規格定案、Plan 核准和憑證 verify；只轉錄已定案的驗收條件。
- [x] 步驟 2.2：執行 `openspec validate e-9710-idle-timeout --type change --strict --json`，與 Spec 驗收條件和現況需求逐條對照，將輸出與結論記入 Plan。

## 驗證與歸檔

- [x] 步驟 3.1：步驟 6「合進 dev 前」的驗證：測試、change strict 驗證、逐條對照，結果留言到本單。
- [ ] 步驟 3.2：步驟 6 通過後、開 PR 前，從 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，核對 `openspec/specs/` 的合併結果與 `openspec/changes/archive/` 的封存內容，提交歸檔並在本單記錄 commit SHA。

## 完成檢查

- [ ] PR 描述只寫 E-9711
- [ ] PR 以「Create a merge commit」合進 `dev`
