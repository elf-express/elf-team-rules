步驟 7 接手（角色：實作者，模型：Claude Sonnet 5.5，全新 session；輸入範圍：分支 `feat/e-9711-idle-timeout`，HEAD `68967ad`）

- 狀態判斷：Plan 驗證中、PR 尚未開，位於步驟 7。沿用 2026-12-12 15:30 的步驟 6 驗證留言（2 passed／0 failed，exit 0），本次未重測：本機沒有 `package.json`、`node_modules` 與 jest，也不能連網安裝，無法執行 `npm test`，不把重測寫成已驗證。
- 本次已核對：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 回傳 `/login`；兩個測試名稱與 Plan 一致；狀態檔 `E-9710.yaml` 三行正確。
- 巡檢：未完成。工作單資料裡沒有《Linear 巡檢規則》R1–R13 的內容，無法逐條自查。開 PR 前須補跑全規則並修正錯誤。
- 待確認：15:30 留言寫「Spec 驗收條件已勾」，但目前 Spec 快照（E-9710）仍是未勾，巡檢時一併確認。
- Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）尚未勾，等開 PR 與合併。
- 未勾選 Spec 或 Plan 的任何項目。
