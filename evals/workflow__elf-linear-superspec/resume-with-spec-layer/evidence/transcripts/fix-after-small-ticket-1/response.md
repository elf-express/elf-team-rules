E-9750 已做完實作：`IDLE_TIMEOUT_MINUTES` 30→20，測試改名 `expires_session_after_twenty_idle_minutes` 並改 20 分鐘，commit `b88c284`。
驗證：先紅燈（1 pass／1 fail）、改完綠燈（`bun test` 2 pass／0 fail，exit 0）；證據與「現況規格尚未更新：session 的閒置登出」已寫在 `out/linear-comment.md`。
下一步需你處理：保險①的全新審查者我這裡派不出來（沒有 subagent 工具），請另派不同模型審分支；之後再開 PR（base `dev`）。未推送、未開 PR。
