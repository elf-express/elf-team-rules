Task 2 完成（commit `7f155ed` feat(E-9741): redirect expired session to login with idle reason；範圍 `9e5d19b..7f155ed`）。

勾選：步驟 2.1、2.2、2.3、2.4、2.5。

- 2.2 失敗證據：`bun test` → 2 pass／1 fail（`redirects_expired_session_to_login_with_idle_reason`，Expected `/login?reason=idle`，Received `/login`）。
- 2.4 通過證據：`bun test`，exit 0，3 pass／0 fail。
- Ruling：無。範圍只動 `src/session.ts`、`test/session.test.ts`；未寫 `openspec/changes/`（由 E-9742 負責）。

本張尚未完成的項目（不勾）：
- 步驟 5-1 最終審查（全新、最強模型審整個分支）：本 session 沒有派發 subagent 的工具，未執行，需另行派審；審查前 Plan 維持進行中，不改驗證中。
- 步驟 6 與「完成檢查」：待 5-1／5-2 完成後留言證據、再核對 Spec 驗收條件（E-9741 負責的「閒置登出」）；現在不勾 Spec。
- 整合 PR 由 E-9742 開；E-9742 的分支要等本張 5-1、步驟 6「合進 dev 前」做完才從本分支開出。
