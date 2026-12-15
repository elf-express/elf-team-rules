Task 2 完成（commit `feat(E-9741): redirect expired session to login with idle reason`，6b0253e，範圍 9e5d19b..6b0253e）。

勾選：步驟 2.1、2.2、2.3、2.4、2.5（Task 2 全部）。

驗證證據（本機 `bun test`）：
- 步驟 2.2：新增 `redirects_expired_session_to_login_with_idle_reason` 後，先失敗（Expected "/login?reason=idle"，Received "/login"），2 pass／1 fail。
- 步驟 2.4：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後，exit 0，3 pass／0 fail。
- 既有 `redirects_expired_session_to_login`（`startsWith("/login")`）未刪、未放寬，仍通過。

Ruling：無。

未勾：「完成檢查」兩項（步驟 6 合進 dev 前驗證證據、整合 PR 連結）；Spec 驗收條件「閒置登出」也不在這則勾，等步驟 6 與最終審查完成後再勾。
