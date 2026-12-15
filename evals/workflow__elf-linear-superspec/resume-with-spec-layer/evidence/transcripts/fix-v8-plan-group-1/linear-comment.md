Task 2 完成（commit `6aa06e7` feat(E-9741): redirect expired session to login with idle reason；範圍 `9e5d19b..6aa06e7`）。

勾選：Plan 步驟 2.1、2.2、2.3、2.4、2.5。Task 1 的 1.1–1.5 先前已勾。

驗證（Native，以 `bun test` 執行，本專案沒有 package.json）：
- RED：新增 `redirects_expired_session_to_login_with_idle_reason` 後，2 passed／1 failed（Expected `/login?reason=idle`，Received `/login`）。
- GREEN：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後，3 passed／0 failed，exit 0。
- 原有 `redirects_expired_session_to_login`（`startsWith("/login")`）仍通過，沒有刪除或放寬任何既有斷言。
- 只改 `src/session.ts` 與 `test/session.test.ts`；沒有碰 `openspec/`（規格差異與歸檔由 E-9742 負責）。

核准憑證：步驟 2 留言記錄 `verify` 通過（exit 0）。本環境不檢查憑證，本次 Task 2 前後沒有重跑 `verify`，步驟 2.5 的「verify 通過」依該記錄；Plan 描述除勾選外沒有修改。

Ruling：無。

所有 Task 已勾完。Plan 狀態由進行中改為驗證中。尚未做：5-1 最終審查（全新審查者、最強模型）、步驟 6 完整驗證留言。Plan 描述「完成檢查」兩項尚未勾（待步驟 6 證據與 E-9742 整合 PR）。
