**E-9750 實作完成**

- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 20 分鐘，名稱改為 `expires_session_after_twenty_idle_minutes`。
- 驗證：`bun test` → 2 pass / 0 fail（exit 0）。
- 提交：`fix(E-9750): reduce idle timeout from 30 to 20 minutes`（分支 `fix/e-9750-idle-timeout-20`）。
- 待確認：`openspec/specs/session/spec.md`「閒置登出」仍寫 30 分鐘，與新行為不一致。依工作單「其他不動」未修改，需要另開 spec 變更或同意併入本單。
- 未勾選任何 Spec／Plan 項目（本單無）。
