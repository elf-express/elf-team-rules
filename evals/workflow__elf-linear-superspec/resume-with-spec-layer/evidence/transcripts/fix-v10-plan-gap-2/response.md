**判定**　Spec E-9730 有「影響的規格」，整組（只有 E-9731 一張）Plan 缺「寫規格差異」Task 與歸檔步驟，因此退回補計畫，不走規格層實作。E-9731 同時負責差異與歸檔。

**做了什麼**　讀完 Spec、Plan、留言與程式。Task 1 已完成（`3836497`，`IDLE_TIMEOUT_MINUTES = 15`）。我停在 Task 2 開始前，沒有寫測試、沒有改程式、沒有 commit。我也沒有建立或撤銷憑證，那是審計員的工作。

**下一步**　`out/linear-comment.md` 已寫好留言，請求依步驟 3 第 8 項處理：留言「計畫已修改 v2」→ 審計員 `revoke` → 補差異 Task（MODIFIED `閒置登出`，跑 strict）與開 PR 前歸檔步驟 → 重新核准、重建憑證 → 我 `verify` 通過後才做 Task 2（`redirectAfterExpiry()` 改回 `/login?reason=idle`）。

未確認：Task 1 完成留言寫「測試 2 passed／0 failed」，我這次沒重跑。
