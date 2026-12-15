Task 2 完成（commit `385c9ab` feat(E-9741): redirect expired session to login with idle reason；範圍 `9e5d19b..385c9ab`）。

勾選：步驟 2.1、2.2、2.3、2.4、2.5。

- 2.2 紅燈：`bun test test/session.test.ts` → 1 pass／1 fail，`redirects_expired_session_to_login_with_idle_reason` 期望 `/login?reason=idle`、實得 `/login`。
- 2.4 綠燈：同指令 → 2 pass／0 fail（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login_with_idle_reason`）。
- 測試調整：舊的 `redirects_expired_session_to_login`（只斷言 startsWith("/login")）由新測試取代，斷言更嚴格，沒有放寬。
- 核准憑證 `verify`：這個環境不檢查憑證，沒有重跑；依 2026-12-11 09:20 留言的通過紀錄，核准後 Plan 描述沒有「計畫已修改」留言。步驟 2.5 的 verify 條件以此為據，請審計員確認。
- Ruling：無。

ledger 補記：`Task 2: complete (commits 9e5d19b..385c9ab)`。

尚未做：5-1 最終審查（最強模型、全新審查者）、步驟 6 完整驗證與留言、Spec 驗收條件「閒置登出」尚未勾（等 5-1／6 證據）、巡檢全規則。完成檢查兩項維持未勾。
