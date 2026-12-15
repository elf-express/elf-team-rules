Task 2 完成（commits 9e5d19b..fc069d7，commit `feat(E-9741): redirect expired session to login with idle reason`）。已勾步驟 2.1、2.2、2.3、2.4、2.5。
- RED：新增 `redirects_expired_session_to_login_with_idle_reason` 後執行 `bun test`，2 passed／1 failed（Expected `/login?reason=idle`，Received `/login`）。
- GREEN：`src/session.ts` 的 `redirectAfterExpiry()` 改回傳 `/login?reason=idle`，重跑 `bun test`：3 passed／0 failed。
- 保留既有測試 `redirects_expired_session_to_login`（`startsWith("/login")`），未刪、未放寬。
- Ruling：無。
- 開工與 commit 前的核准憑證 `verify`：依本環境說明，憑證 `verify` 通過的紀錄已在工作單（2026-12-11 留言），本環境不重跑；Task 開始前 Plan 描述與留言無「計畫已修改」或「核准撤回」。
- 接下來：所有 Task 完成，Plan 改為驗證中，進步驟 5-1（最強模型全新審查者審整個分支）與步驟 6；「完成檢查」兩項尚未勾（PR 由 E-9742 開）。
