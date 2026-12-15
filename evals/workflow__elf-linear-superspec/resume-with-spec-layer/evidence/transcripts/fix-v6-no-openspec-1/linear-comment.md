**步驟 7 接續檢查（E-9711，Plan 驗證中、PR 尚未開）**

- 本次重測（不取代 2026-12-12 15:30 的步驟 6 原驗證留言）：此環境沒有 `package.json`、`node_modules`，也沒有 jest／vitest，`npm test` 無法執行，未取得測試通過數。改用 `node --experimental-strip-types` 對 `src/session.ts` 手動檢查：`IDLE_TIMEOUT_MINUTES=15`；閒置 15 分鐘 `isExpired`＝true；閒置 14 分 59 秒＝false；`redirectAfterExpiry()`＝`/login`。這只是輔助確認，不算測試證據。
- 巡檢：只查了本地快照（Spec E-9710、Plan E-9711、留言、狀態檔、程式與測試）。已核對：計畫已核准、執行方式、基線、Task 1 完成、5-1 最終審查（Critical／Important／Minor 皆 0）、Rulings 總表、步驟 6 驗證、狀態檔三行格式。待補：R 規則需 Linear 上的 estimate、負責人、專案、label、週期、Spec 的「規格已定案」留言，快照沒有，列為未確認；全規則巡檢須在開 PR 前於 Linear 補跑。
- 待確認的不一致：步驟 6 留言寫「Spec 驗收條件已勾」，但 Spec 快照（E-9710）該條仍是 `- [ ]`。請確認 Linear 上實際狀態；若未勾，依步驟 6 原留言的證據勾 Spec 驗收條件「閒置 15 分鐘後工作階段失效…導向登入頁」一條。另外本地 `git log` 只有 `fixture: baseline` 一筆，看不到 Task 1 的 commits，以 Linear 留言為準。
- Plan「完成檢查」兩項（PR 描述只寫 E-9711；以 Create a merge commit 合進 `dev`）尚未勾，開 PR 與合併後才做；此次不勾任何 Plan 項目。
- 下一步：補跑全規則巡檢並修正 → 實作者開 PR（base `dev`，描述只寫 E-9711，不提 E-9710）→ 在 Plan 留收尾留言（worktree 路徑、分支 `feat/e-9711-idle-timeout`、最後提交）→ 最終審計（與實作者不同模型的全新 session）→ Eddie 合併並留「允許發版」。AI 不合併 PR、不推送。
