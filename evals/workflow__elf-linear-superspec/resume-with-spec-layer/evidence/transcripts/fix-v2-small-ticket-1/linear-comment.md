實作完成（單一開發工作單，E-9750）

- commit：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`（`src/session.ts`、`test/session.test.ts`）
- TDD：先改測試為 `expires_session_after_twenty_idle_minutes`，`bun test` 失敗（1 pass / 1 fail，RED）；再把 `IDLE_TIMEOUT_MINUTES` 改為 20，`bun test` 2 pass / 0 fail，exit 0（GREEN）。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依規則本單不寫 `openspec/`，由 Eddie 另行安排。
- 保險①（全新、不同模型審查者）：本環境無法派發 subagent，尚未執行，需補審整個分支（`git merge-base origin/dev HEAD`）。
- 未做：推送與 PR（此環境不連線、不開 PR）。
