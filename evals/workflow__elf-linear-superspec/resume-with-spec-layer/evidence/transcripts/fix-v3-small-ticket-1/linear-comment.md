E-9750 已完成，commit `fix(E-9750): shorten idle timeout from 30 to 20 minutes`（分支 `fix/e-9750-idle-timeout-20`）。

- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20。
- `test/session.test.ts`：期限改 20 分鐘，測試更名為 `expires_session_after_twenty_idle_minutes`。
- 驗證：`bun test`，exit code 0，2 pass / 0 fail。

待確認：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與程式不一致。本單範圍為「其他不動」，未修改，請決定是否另開單同步。

尚未建立 PR、未經不同模型審查者審查。
