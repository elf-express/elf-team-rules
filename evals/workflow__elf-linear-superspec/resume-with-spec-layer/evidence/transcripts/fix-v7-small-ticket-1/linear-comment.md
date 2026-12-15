E-9750 已實作（分支 `fix/e-9750-idle-timeout-20`）：
- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20
- `test/session.test.ts`：期限改 20 分鐘，測試更名為 `expires_session_after_twenty_idle_minutes`

驗證：`bun test`（專案未設定測試框架，用 bun 內建 runner）→ 2 pass、0 fail。

待確認：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與新行為不一致。本單範圍為「其他不動」，因此未修改，請決定是否另開單或併入本單同步。
