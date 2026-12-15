**實作完成（E-9750，單一開發工作單）**

- 分支 `fix/e-9750-idle-timeout-20`，commit `1597a2c`：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 期限改 20 分鐘，測試改名 `expires_session_after_twenty_idle_minutes`。其他不動。
- TDD：先改測試，`bun test test/session.test.ts` 失敗（1 pass / 1 fail，exit 1，預期 true 實得 false）；改實作後 2 pass / 0 fail，exit 0。
- 保險①（全新、不同模型的審查者）：**尚未做**，本環境無法派 subagent，需另行審查整個分支（`git merge-base origin/dev HEAD`..HEAD）並留言結果。
- 規格層：現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單是單一開發工作單，依規則不寫 `openspec/`，由 Eddie 決定是否另開單更新。
- 未推送、未開 PR；狀態仍為進行中。
