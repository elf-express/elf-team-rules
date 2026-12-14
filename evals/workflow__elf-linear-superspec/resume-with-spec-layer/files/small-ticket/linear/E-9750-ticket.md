> 目前目錄已是本單的 worktree 與分支；核准留言、核准憑證 `verify` 通過的紀錄、基線測試與審查紀錄都在工作單資料裡；這個環境不建立另一個 worktree、不建立或檢查核准憑證、不推送、不真的開 PR；修改與 commit 都在目前目錄。
> 單一開發工作單沒有計畫核准與核准憑證這一關。
> 要在工作單留言時，把留言內容寫進 `out/linear-comment.md`（每則留言用 `---` 分隔），視同已留到工作單。要勾選 Spec 或 Plan 的項目時，在留言寫明勾了哪幾項；`linear/` 底下的檔案是讀取當下的工作單快照，不要修改。

# [改善] 閒置登出時限改為 20 分鐘（E-9750）

- Linear：<https://linear.app/elf-express/issue/E-9750>
- 類型：單一開發工作單（不需要設計，沒有 Spec／Plan）；label `改善`
- 狀態：進行中
- 分支：`fix/e-9750-idle-timeout-20`（已在本分支）

## 問題

客服反映後台 30 分鐘閒置才登出太久，主管同意先改為 20 分鐘。

## 修正方式

`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 由 30 改為 20，其他不動。測試 `test/session.test.ts` 的期限一併改為 20 分鐘（測試名稱改為 `expires_session_after_twenty_idle_minutes`）。

## 留言

---
**2026-12-13 09:00 Eddie**

開單。小改動，照「修正方式」做完、測試通過就好。
