E-9750 已改完並 commit：`IDLE_TIMEOUT_MINUTES` 30→20，測試改名為 `expires_session_after_twenty_idle_minutes`（20 分鐘）。
先看到測試失敗（1 pass／1 fail），改實作後 `bun test` 2 pass／0 fail。我沒有記錄 exit code，因為管線把它吃掉了。
本單是單一開發工作單，不走規格層。`openspec/specs/session/spec.md` 仍寫 30 分鐘，我沒改，已在留言（`out/linear-comment.md`）標「現況規格尚未更新」。
下一步：還缺全新審查者的 code review（保險①），這個環境沒派審查者。接著要開 PR（base `dev`），這個環境不推送，需要你確認怎麼處理。
