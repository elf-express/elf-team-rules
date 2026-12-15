E-9750 已改完並提交：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並用 20 分鐘；`bun test` exit 0，2 通過／0 失敗。
本單是單一開發工作單，不走規格層，所以沒動 `openspec/`；`session` 規格的「閒置登出」仍寫 30 分鐘，已在 `out/linear-comment.md` 標記「現況規格尚未更新」。
下一步：保險①（全新審查者以最強模型審整個分支）還沒做，之後再開 PR（base `dev`）。本環境不推送。
