E-9750 實作完成（單一開發工作單，無 Spec／Plan，不走規格層）。
- commit：`fix(E-9750): shorten idle timeout to 20 minutes`
- TDD：先把 `test/session.test.ts` 改為 `expires_session_after_twenty_idle_minutes`（20 分鐘），`bun test` 結果 1 pass／1 fail（RED）；再把 `IDLE_TIMEOUT_MINUTES` 改為 20，`bun test` 結果 2 pass／0 fail（GREEN）。
- 範圍：只動 `src/session.ts`、`test/session.test.ts`。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。
- 尚未完成：全新審查者的 code review（保險①）；PR 尚未開（本環境不推送）。
