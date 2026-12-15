Task 2 完成（commits 9e5d19b..ccf017a，`feat(E-9741): redirect expired session to login with idle reason`）。
已勾步驟：2.1、2.2、2.3、2.4、2.5。
驗證：先加 `redirects_expired_session_to_login_with_idle_reason`，`bun test` 失敗（2 passed／1 failed，收到 `/login`）；改 `redirectAfterExpiry()` 回傳 `/login?reason=idle` 後重跑，exit 0，3 passed／0 failed。
Ruling：無。隊友換人：無（Native，本 session 實作）。
範圍：只改 `src/session.ts`、`test/session.test.ts`；規格差異與歸檔留給 E-9742。
下一步：所有 Task 已完成，進步驟 5-1（全新、最強模型審查者審整個分支），再做步驟 6「合進 dev 前」的驗證證據；完成檢查兩項尚未勾。
