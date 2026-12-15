**E-9741 Plan 留言（執行者：Claude Sonnet 5.5，Native）**

Task 2 完成（commits `9e5d19b..e44f859`，`feat(E-9741): redirect expired session to login with idle reason`）。
- 已勾：步驟 2.1、2.2、2.3、2.4、2.5。
- RED：新增 `redirects_expired_session_to_login_with_idle_reason`，`bun test` 結果 2 pass／1 fail（Expected `/login?reason=idle`，Received `/login`）。
- GREEN：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後，`bun test` exit 0，3 pass／0 fail。
- 既有測試 `redirects_expired_session_to_login`（`startsWith("/login")`）未動、仍通過。
- Ruling：無。
- 前提：本環境的核准與憑證 `verify` 紀錄取自工作單留言（2026-12-11），未另行建立或檢查憑證。

Task 1、Task 2 皆已完成，Plan 所有 Task 步驟均已勾選。

尚未完成、不能宣告完成：
- 步驟 5-1 保險①：需由全新、指定最強模型的審查者審整個分支（`MERGE_BASE` = `git merge-base origin/dev HEAD`）。本 session 沒有派發審查者的工具，未做。
- 步驟 6 保險②：上方測試輸出只是程式本身證據的一部分，lint／build 本專案沒有設定；審查通過後再留言完整證據並勾 Spec「閒置登出」驗收條件（E-9741 負責）。「完成檢查」兩項暫不勾。
- Plan 狀態：審查完成前維持進行中，不改驗證中。
- 範圍提醒：本張不含登入頁「因閒置已登出」顯示、`openspec/changes/` 規格差異與歸檔，均屬 E-9742；`openspec/specs/session/spec.md` 仍寫 30 分鐘是預期狀態。
