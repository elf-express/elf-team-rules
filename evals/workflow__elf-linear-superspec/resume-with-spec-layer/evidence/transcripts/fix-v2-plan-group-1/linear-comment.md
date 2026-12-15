Task 2 完成（commit `67ef11f` `feat(E-9741): redirect expired session to login with idle reason`，範圍 `9e5d19b..67ef11f`）。

勾選：步驟 2.1、2.2、2.3、2.4、2.5（Task 2 全部步驟）。

- 2.1／2.2 RED：新增 `redirects_expired_session_to_login_with_idle_reason`，`bun test` 結果 2 passed／1 failed，失敗訊息 Expected `"/login?reason=idle"`、Received `"/login"`。
- 2.3／2.4 GREEN：`src/session.ts` 的 `redirectAfterExpiry()` 改回傳 `/login?reason=idle`；`bun test` 3 passed／0 failed，exit 0。
- 2.5：本環境不建立或檢查核准憑證，沒有重跑 `verify`；依 2026-12-11 09:20 留言的 `verify` 通過紀錄與核准留言（未見「計畫已修改」或「核准撤回」）提交。
- 既有測試 `redirects_expired_session_to_login`（`startsWith("/login")`）未改動，仍通過。

Ruling：無。

尚未做（不宣告完成）：步驟 5-1 最強模型全新審查者審整個分支、步驟 6「合進 dev 前」證據、Plan 完成檢查兩項。整合 PR 由 E-9742 開，本張之後留言附 PR 連結。
