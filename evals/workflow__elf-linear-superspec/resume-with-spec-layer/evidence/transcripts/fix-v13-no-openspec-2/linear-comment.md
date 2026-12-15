步驟 7 收尾前狀態（接手 session，重測與巡檢進度）：

- 本次重測（不是步驟 6 的原驗證）：此 worktree 沒有 `package.json`、`jest`，無法執行 `npm test`。改用 node v24.15.0 `--experimental-strip-types` 加最小 `test`/`expect` shim，在 `$TMPDIR` 副本跑同一份 `test/session.test.ts`：2 passed／0 failed，exit 0。這只證明斷言在目前程式上成立，不等同 `npm test`。
- 巡檢：本環境只有 E-9710／E-9711 的工作單快照，沒有《Linear 巡檢規則》（R1–R13、W1–W6）。能對照快照的只有 R13（Plan 有「計畫已核准」留言，2026-12-11 Eddie）。其餘規則未查，巡檢尚未完成，開 PR 前須補跑全規則並修正錯誤。
- 快照不一致：2026-12-12 15:30 留言寫「Spec 驗收條件已勾」，但 E-9710 快照的驗收條件仍是 `- [ ]`。請在 Linear 確認，沒勾就依該則證據補勾；本 session 不勾。
- 未勾 Plan「完成檢查」：PR 描述只寫 E-9711、以 Create a merge commit 合進 `dev`，兩項都要等 PR 開出與合併後才勾。
- 尚未做：收尾留言（選項、PR 連結、worktree 路徑、分支、最後提交）；本環境不推送、不開 PR。
