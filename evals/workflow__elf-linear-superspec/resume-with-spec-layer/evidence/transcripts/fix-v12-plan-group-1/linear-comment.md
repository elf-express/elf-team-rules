Task 2 完成（commit `feat(E-9741): redirect expired session to login with idle reason`，見 `git log`；範圍為 `9e5d19b..HEAD`）。

勾選 E-9741 Plan：步驟 2.1、2.2、2.3、2.4、2.5。

TDD 證據（`bun test`）：
- RED：新增 `redirects_expired_session_to_login_with_idle_reason` 後 1 pass／1 fail（Expected `/login?reason=idle`，Received `/login`）。
- GREEN：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後 2 pass／0 fail。

Ruling：舊測試 `redirects_expired_session_to_login` 只斷言 `startsWith("/login")`，與新測試重疊，直接改名並收緊斷言，沒另留一份——理由：同一行為只留一個測試；錯了的代價：極低（可還原）。

Task 1 與 Task 2 已全部完成；下一步是步驟 5-1 最終審查（最強模型審整個分支）與步驟 6 驗證，之後 E-9742 才從本分支完成點開出。
