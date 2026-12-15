步驟 7 接手重測（不取代 2026-12-12 15:30 步驟 6 原驗證留言）：

- 環境：分支 `feat/e-9711-idle-timeout`，工作樹乾淨；目錄沒有 `package.json`，無法跑 `npm test`，改用 `bun test`（bun 1.3.13）。
- 結果：`bun test` → 2 pass／0 fail，exit 0（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`）。
- 現況：PR 尚未開、尚未合進 `dev`；Plan 完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）維持未勾，本次沒有勾任何項目。
- 巡檢：本機沒有 R1–R13／W1–W6 規則文件，全規則巡檢尚未完成，開 PR 前須補跑並修正錯誤。
