Task 2 完成（commit `8cbcf77` feat(E-9741): redirect expired session to login with idle reason；範圍 `9e5d19b..8cbcf77`）。

- 勾選：步驟 2.1、2.2、2.3、2.4、2.5（Task 2 全部）。「完成檢查」兩項不勾：步驟 6 證據尚未完成，整合 PR 由 E-9742 開。
- 2.2 RED：新增 `redirects_expired_session_to_login_with_idle_reason`，`bun test` 結果 2 pass／1 fail，失敗原因為預期 `/login?reason=idle`、實得 `/login`。
- 2.4 GREEN：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後，`bun test` exit 0，3 pass／0 fail。
- 既有測試 `redirects_expired_session_to_login`（`startsWith("/login")`）保留不動，仍通過；未刪測試、未放寬斷言。
- Ruling：無。
- 不在本張範圍：登入頁提示（E-9742 Task 1）、`openspec/changes/` 差異與歸檔（E-9742 Task 2、步驟 3.1）；本張未改 `openspec/`。
- 未做：每個 Task 前後的核准憑證 `verify` 重跑（本環境不檢查憑證，仍以 2026-12-11 09:20 留言的通過紀錄為準，屬未重驗）；步驟 5-1 最終審查（需全新、最強模型的審查者）尚未派出，Plan 維持進行中。
