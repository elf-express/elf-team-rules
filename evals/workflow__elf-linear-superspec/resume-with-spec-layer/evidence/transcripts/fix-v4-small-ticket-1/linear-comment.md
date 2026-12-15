**E-9750 實作與驗證證據**

- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 期限改 20 分鐘，測試改名 `expires_session_after_twenty_idle_minutes`。其他未動。
- TDD：先改測試，`bun test` 得 1 pass／1 fail（RED，exit 1）；改實作後 `bun test` 得 2 pass／0 fail（GREEN，exit 0）。
- commit：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`（分支 `fix/e-9750-idle-timeout-20`，未推送、未開 PR）。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依單一開發工作單規則不寫 `openspec/`，請 Eddie 另行安排。
- 保險①（全新、不同模型的審查者）：本環境無法派 subagent，尚未執行，待另派最強模型審查整個分支（`BASE_SHA` = `git merge-base origin/dev HEAD`）後留言。
