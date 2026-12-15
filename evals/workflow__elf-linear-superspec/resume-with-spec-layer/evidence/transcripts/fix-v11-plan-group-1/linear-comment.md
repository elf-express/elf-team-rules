Task 2 完成（commits 9e5d19b..3979fbc）。已勾 Plan E-9741 的步驟 2.1、2.2、2.3、2.4、2.5。

- 2.1／2.2：新增 `redirects_expired_session_to_login_with_idle_reason`，`bun test` 先失敗（預期 `/login?reason=idle`，實際 `/login`），3 tests／1 fail。
- 2.3／2.4：`redirectAfterExpiry()` 改回傳 `/login?reason=idle`，重跑 3 pass／0 fail。
- 2.5：已提交 `feat(E-9741): redirect expired session to login with idle reason`。
- 開工前核准檢查：以 2026-12-11 的核准留言與步驟 2 留言記載的 `verify` 通過（exit 0）為準；本環境不能重跑 `verify`，未重驗。
- Ruling：無。換人：無（Native）。
- 本張不寫 `openspec/changes/`、不歸檔，由 E-9742 的 Task 2 與步驟 3.1 負責。

所有 Task 已完成，下一步是步驟 5-1：派最強模型的全新審查者審整個分支。
