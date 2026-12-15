Task 2 完成（commits `9e5d19b..89d611e`，本 Task 為 `89d611e feat(E-9741): redirect expired session to login with idle reason`）。

- 勾選：步驟 2.1、2.2、2.3、2.4、2.5。
- TDD：先新增 `redirects_expired_session_to_login_with_idle_reason`，重跑為 2 pass／1 fail（`Expected "/login?reason=idle"`，`Received "/login"`）。`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後為 3 pass／0 fail，`bun test` exit 0。
- 舊測試 `redirects_expired_session_to_login`（`startsWith("/login")`）仍通過，沒有刪除或放寬。
- Task 開始前與勾選前的核准憑證 `verify`：這個環境不能執行，未重跑；沿用 2026-12-11 09:20 的 `verify` 通過紀錄。
- Ruling：無。
- 範圍：只改 `src/session.ts`、`test/session.test.ts`；本張不寫 `openspec/changes/`（由 E-9742 負責）。

尚未做：步驟 5-1 最終審查（需全新、最強模型的審查者審整個分支）與步驟 6「合進 dev 前」證據；「完成檢查」兩項維持未勾。
