Task 2 完成（commit `feat(E-9741): redirect expired session to login with idle reason`，見 `git log`）。
- 勾選：步驟 2.1、2.2、2.3、2.4、2.5。
- 紅燈：新增 `redirects_expired_session_to_login_with_idle_reason` 後 `bun test` 為 2 pass／1 fail（Received "/login"）。
- 綠燈：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後 `bun test` 為 3 pass／0 fail。
- 既有 `redirects_expired_session_to_login`（startsWith）保留，未放寬或刪除任何斷言。
- Ruling：無。
- 核准憑證 `verify`：此環境無法重跑，依 09:20 留言的通過紀錄，未自行建立或檢查憑證。
- 範圍：本張不寫 `openspec/changes/`，由 E-9742 負責。

所有 Task 已完成；Plan 完成檢查中「合進 dev 前」驗證證據，與步驟 5-1 最終審查（最強模型、全新審查者）尚未做，不宣告完成。
