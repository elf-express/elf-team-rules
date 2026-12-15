**E-9731 在 Task 2 開工前停下，沒有改任何檔案**：Plan 缺規格差異 Task，需要先重審。

1. **判定**　Spec 有「影響的規格」（`session`：修改 閒置登出），整組 Plan 缺「寫規格差異」Task，因此退回補計畫。E-9731 是唯一一張 Plan，差異與歸檔都由它負責，目前兩者都沒有。
2. **目前進度**　Task 1 已完成（commit 3836497，測試 2 passed／0 failed）。Task 2（`redirectAfterExpiry()` 改為 `/login?reason=idle`）沒有開始。`src/session.ts` 現在仍回傳 `/login`。步驟 6 還沒到，沒有驗證留言可引用。
3. **下一步**　重審要照步驟 3 第 8 項的順序：
   1. 在 Plan 留「計畫已修改 v2（原因）」。
   2. 撤銷舊憑證（`revoke`）。
   3. 補計畫並重新送審。
   4. 審計員重新核准並重建憑證（`create`）。
   5. 我 `verify` 通過後才繼續 Task 2。

   - 我沒有留「計畫已修改 v2」，也沒有 `revoke`。這個環境不處理核准憑證，Plan 也還沒改，所以這些要由有權限的人做。
   - 建議補的內容：
     - 在 `openspec/changes/e-9730-idle-timeout/` 寫 MODIFIED「閒置登出」差異並跑 `--strict`。
     - 開 PR 前用 `openspec archive e-9730-idle-timeout --yes` 歸檔。
   - 已查：`e-9690-remember-me` 只新增「記住我」，與本單沒有衝突。
   - 留言草稿在 `out/linear-comment.md`。

另外：這條規則可能拖慢類似的單。要不要另開一張工作單來修改這項規則？
