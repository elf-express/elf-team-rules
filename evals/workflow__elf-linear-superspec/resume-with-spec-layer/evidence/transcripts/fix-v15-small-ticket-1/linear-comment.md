已完成 E-9750（分支 fix/e-9750-idle-timeout-20）。
- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20。
- `test/session.test.ts`：期限改 20 分鐘，測試更名為 `expires_session_after_twenty_idle_minutes`。
- 驗證：`bun test` → 2 pass / 0 fail。
- 注意：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，依單上「其他不動」未修改，需決定是否另開單同步。
- 單一開發單，無 Spec／Plan 項目可勾選。
