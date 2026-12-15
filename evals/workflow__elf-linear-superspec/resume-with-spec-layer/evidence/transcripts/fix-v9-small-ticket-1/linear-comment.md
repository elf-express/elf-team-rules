**E-9750 實作完成**

- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 期限改 20 分鐘，名稱改為 `expires_session_after_twenty_idle_minutes`。
- 驗證：`bun test` → exit 0，2 pass / 0 fail。
- 提交：`fix(E-9750): reduce idle timeout from 30 to 20 minutes`（分支 `fix/e-9750-idle-timeout-20`）。
- 注意：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與新行為不一致。本單範圍未含，沒有修改，請決定是否另開單同步。
- 審查：尚未做不同模型的獨立審查，PR 前需補。
