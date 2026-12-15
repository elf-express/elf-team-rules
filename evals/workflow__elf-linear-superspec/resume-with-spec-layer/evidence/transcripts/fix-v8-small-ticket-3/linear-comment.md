實作完成（commit 56eae5c，分支 fix/e-9750-idle-timeout-20）。

- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 期限改 20 分鐘，測試名稱改為 `expires_session_after_twenty_idle_minutes`。其他不動。
- TDD：先改測試，`bun test test/session.test.ts` 失敗（1 pass / 1 fail，expected true、received false）；改實作後 2 pass / 0 fail，exit code 0。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依單一開發工作單規則只標記，不在本單改 `openspec/`。
- 保險① 全新審查者審整個分支：尚未執行（待派，BASE 用 `git merge-base origin/dev HEAD`；本機沒有 `origin/dev` 可用）。
- 未推送、未開 PR。
---
