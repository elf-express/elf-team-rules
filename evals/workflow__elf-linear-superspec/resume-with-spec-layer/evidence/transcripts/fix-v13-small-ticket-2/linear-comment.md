**E-9750 實作與驗證（實作者：Claude Sonnet 5.5，本 session）**

- commit：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`（`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改名 `expires_session_after_twenty_idle_minutes`、期限改 20 分鐘）。
- RED：只改測試後執行 `bun test`，`expires_session_after_twenty_idle_minutes` 失敗（Expected true / Received false），1 pass、1 fail。
- GREEN：改程式後執行 `bun test`，exit code 0，2 pass、0 fail。
- 保險①（全新、不同模型的審查者）：本 session 沒有可派 subagent 的工具，**尚未執行**，需另開全新 session 以最強模型審 `git merge-base origin/dev HEAD..HEAD`。
- 現況規格尚未更新：`session` 的「閒置登出」仍寫 30 分鐘。
- 未推送、未開 PR。
