Task 2 完成（commits 9e5d19b..HEAD，見 `git log`：`feat(E-9741): redirect expired session to login with idle reason`）。
TDD：步驟 2.2 先看到 `redirects_expired_session_to_login_with_idle_reason` 失敗（2 pass／1 fail，收到 `/login`）；步驟 2.4 改 `redirectAfterExpiry()` 回傳 `/login?reason=idle` 後 3 passed／0 failed（`bun test`，exit 0）。
已勾：步驟 2.1、2.2、2.3、2.4、2.5。Ruling：無。
Task 前後的核准憑證 `verify`：本環境不檢查憑證，未重跑；沿用 2026-12-11 的 verify 通過紀錄，Plan 之後沒有「計畫已修改」或「核准撤回」留言。
