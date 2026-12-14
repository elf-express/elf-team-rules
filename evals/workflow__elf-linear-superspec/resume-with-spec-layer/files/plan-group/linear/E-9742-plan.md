> 目前目錄已是本單的 worktree 與分支；核准留言、核准憑證 `verify` 通過的紀錄、基線測試與審查紀錄都在工作單資料裡；這個環境不建立另一個 worktree、不建立或檢查核准憑證、不推送、不真的開 PR；修改與 commit 都在目前目錄。
> 要在工作單留言時，把留言內容寫進 `out/linear-comment.md`（每則留言用 `---` 分隔），視同已留到工作單。要勾選 Spec 或 Plan 的項目時，在留言寫明勾了哪幾項；`linear/` 底下的檔案是讀取當下的工作單快照，不要修改。

# [Plan] 閒置登出改為 15 分鐘並顯示提示：登入頁提示與規格差異（E-9742）

- Linear：<https://linear.app/elf-express/issue/E-9742>
- 父 Spec：E-9740（Plan 群組最後一張，blocked by E-9741）
- 狀態：待辦（已核准，還沒開工；分支要等 E-9741 到完成點後才從它開出）
- 執行方式：Native

## Task 1：登入頁顯示閒置提示

**Covers:** 閒置登出提示
**測試:** `shows_idle_notice_when_reason_is_idle`

- [ ] 步驟 1.1–1.5：TDD 五步（略）。

## Task 2：寫規格差異

**Covers:** 閒置登出、閒置登出提示
**檔案:** `openspec/changes/e-9740-idle-timeout/proposal.md`、`openspec/changes/e-9740-idle-timeout/specs/session/spec.md`

- [ ] 步驟 2.1：檢查規格定案、Plan 核准和憑證 verify；只轉錄已定案的驗收條件（整個群組的兩條）。
- [ ] 步驟 2.2：執行 change strict 驗證並逐條對照，結果記入本單。

## 驗證與歸檔

- [ ] 步驟 3.1：步驟 6 通過後、開整合 PR 前，執行 `openspec archive e-9740-idle-timeout --yes`，提交歸檔並記錄 commit。
