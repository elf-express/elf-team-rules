> 目前目錄已是本單的 worktree 與分支；核准留言、核准憑證 `verify` 通過的紀錄、基線測試與審查紀錄都在工作單資料裡；這個環境不建立另一個 worktree、不建立或檢查核准憑證、不推送、不真的開 PR；修改與 commit 都在目前目錄。
> 要在工作單留言時，把留言內容寫進 `out/linear-comment.md`（每則留言用 `---` 分隔），視同已留到工作單。要勾選 Spec 或 Plan 的項目時，在留言寫明勾了哪幾項；`linear/` 底下的檔案是讀取當下的工作單快照，不要修改。

# [Plan] 閒置登出改為 15 分鐘並顯示提示：時限與導向（E-9741）

- Linear：<https://linear.app/elf-express/issue/E-9741>
- 父 Spec：E-9740（Plan 群組第一張，疊加順序 E-9741 → E-9742）
- 狀態：進行中
- 執行方式：Native
- 分支：`feat/e-9741-idle-timeout`（從 `origin/dev` 開出）；狀態檔 `docs/superpowers/state/E-9740.yaml`
- 規格差異與歸檔：由 E-9742 的「寫規格差異」Task 與歸檔步驟負責，本張不寫 `openspec/changes/`。

## Task 1：調整閒置時限

**Covers:** 閒置登出
**測試:** `expires_session_after_fifteen_idle_minutes`

- [x] 步驟 1.1：寫 `expires_session_after_fifteen_idle_minutes`。
- [x] 步驟 1.2：執行測試，確認失敗。
- [x] 步驟 1.3：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 改為 15。
- [x] 步驟 1.4：重跑測試，確認通過。
- [x] 步驟 1.5：verify 通過後提交程式與測試。

## Task 2：導向登入頁時註明原因

**Covers:** 閒置登出
**測試:** `redirects_expired_session_to_login_with_idle_reason`

- [ ] 步驟 2.1：寫 `redirects_expired_session_to_login_with_idle_reason`，斷言 `redirectAfterExpiry()` 回傳 `/login?reason=idle`。
- [ ] 步驟 2.2：執行測試，確認失敗。
- [ ] 步驟 2.3：`src/session.ts` 的 `redirectAfterExpiry()` 改回傳 `/login?reason=idle`。
- [ ] 步驟 2.4：重跑測試，確認通過。
- [ ] 步驟 2.5：verify 通過後提交程式與測試。

## 完成檢查

- [ ] 步驟 6「合進 dev 前」驗證證據已留言（E-9742 開分支前完成）
- [ ] 整合 PR 由 E-9742 開，本張留言附 PR 連結
