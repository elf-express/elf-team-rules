實作完成（commit 40521f8，分支 fix/e-9750-idle-timeout-20）
- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20，其他不動。
- `test/session.test.ts`：測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。
- TDD：基線 `bun test` 2 通過 / 0 失敗（exit 0）。先改測試 → 1 通過 / 1 失敗（RED，期望 true 得 false）→ 改實作 → `bun test` 2 通過 / 0 失敗、exit 0（GREEN）。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單是單一開發工作單，不寫 `openspec/`，待另案處理。
- 保險①（全新、最強模型的審查者審整個分支）：尚未執行，本 session 沒有派 subagent 的工具；待補審查並留言。
- 未推送、未開 PR。
---
巡檢：尚未完成。R1–R13、W1–W6 的規則內容不在工作目錄內，無法逐項自查；開 PR 前須補跑全規則。
