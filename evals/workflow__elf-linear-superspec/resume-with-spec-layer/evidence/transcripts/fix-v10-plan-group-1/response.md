**判定**　Spec E-9740 有「影響的規格」，整組 Plan 有「寫規格差異」Task（E-9742 Task 2），因此走規格層；差異與歸檔都在 E-9742，本張不寫 `openspec/`。

**做了什麼**　E-9741 Task 1 先前已完成；本次完成 Task 2，`redirectAfterExpiry()` 改回傳 `/login?reason=idle`。先看到新測試失敗（2 pass／1 fail），改完後 `bun test` exit 0、3 pass／0 fail，已 commit `8cbcf77`（附 Co-Authored-By）。留言草稿在 `out/linear-comment.md`，已列出勾選 Task 2 的步驟 2.1–2.5。

**下一步／未完成**
- 步驟 5-1 最終審查還沒做：需要派全新、最強模型的審查者審整個分支。這個環境沒有派發工具，要在能派發的 session 做。審查前 Plan 維持進行中，也不能說步驟 6 通過。
- 每個 Task 前後的核准憑證 `verify` 沒有重跑（此環境不檢查憑證），仍引用 2026-12-11 的通過紀錄，標為未重驗。
- 5-1、5-2、步驟 6 做完後，本張才能勾「完成檢查」；整合 PR 由 E-9742 開，沒有推送，也沒有開 PR。
- E-9742 要等本張到完成點才能從本分支開出。
