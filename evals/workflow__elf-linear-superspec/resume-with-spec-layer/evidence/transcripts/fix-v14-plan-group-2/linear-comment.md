Task 2 完成（commit `6a5514a`，範圍 `9e5d19b..6a5514a`）。
已勾：步驟 2.1、2.2、2.3、2.4、2.5。
- 2.2 紅燈：`bun test` 2 pass／1 fail，`redirects_expired_session_to_login_with_idle_reason` 期望 `/login?reason=idle`、實際 `/login`。
- 2.4 綠燈：`bun test` exit 0，3 pass／0 fail。
- 變更：`src/session.ts` 的 `redirectAfterExpiry()` 改回傳 `/login?reason=idle`；`test/session.test.ts` 新增上述測試，保留原 `redirects_expired_session_to_login`。
- 核准憑證 `verify`：此環境不建立也不檢查憑證，沿用 2026-12-11 步驟 2 留言的通過紀錄，本次未重跑，標「未確認」。
Ruling：無。

ledger 重建：`Task 2: complete (commits 9e5d19b..6a5514a)`。

下一步：Task 全部完成後 Plan 改驗證中，步驟 5-1 由最強模型審整個分支；步驟 6「合進 dev 前」證據需在 E-9742 開分支前留言。
---
