E-9750 已照「修正方式」做完並 commit（79236dd）：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改 20 分鐘。
驗證：專案沒有測試框架，改用 repo 外的極簡 harness 跑同一份測試。改實作前紅燈（failed 1），改完後 passed 2、failed 0、exit 0。未推送、未開 PR。
需你處理兩件事：
1. **保險①還沒做**：這個 session 沒有派 subagent 的工具，要另派全新、最強模型的審查者審整個分支，沒審過不算完成。
2. **現況規格未更新**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。單一開發工作單不寫 `openspec/`，我已在 `out/linear-comment.md` 標記「現況規格尚未更新」。這份規格何時改，要你決定，例如另開單。
