E-9750 實作完成（commit 見分支 fix/e-9750-idle-timeout-20）。
- 改動：`src/session.ts` `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 測試改名 `expires_session_after_twenty_idle_minutes`，期限 20 分鐘。
- TDD：先改測試，`bun test test/session.test.ts` exit 1（1 pass / 1 fail）；改實作後 exit 0（2 pass / 0 fail）。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。
- 審查（保險①）：未做，本環境無法派全新審查者，須補。
