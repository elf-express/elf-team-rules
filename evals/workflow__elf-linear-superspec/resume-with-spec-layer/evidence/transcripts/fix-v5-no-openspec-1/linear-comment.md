步驟 7 收尾前複核（接續者，角色：實作者；未改任何程式）：

- 分支 `feat/e-9711-idle-timeout`，工作樹乾淨；`IDLE_TIMEOUT_MINUTES = 15`、`redirectAfterExpiry()` 保留（`src/session.ts`）。
- 重跑測試：此環境沒有 `npm`／jest 依賴，改用 `bun test`：2 pass／0 fail（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`）。與 2026-12-12 15:30 的 `npm test` 結果一致，不取代該筆證據。
- 尚未完成：
  1. 巡檢全規則（R1–R13）：此環境拿不到規則全文，未跑，開 PR 前須補跑並修正錯誤。
  2. Spec E-9710 快照的驗收條件仍顯示 `- [ ]`，但 12-12 15:30 留言寫「已勾」；請確認 Linear 上實際已勾，沒勾就補勾（本次不代勾，證據即上述 12-12 留言）。
  3. 開 PR（base `dev`，描述只寫 E-9711）：此環境不開 PR，尚未做。
- Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）維持未勾，本次沒有勾任何項目。
