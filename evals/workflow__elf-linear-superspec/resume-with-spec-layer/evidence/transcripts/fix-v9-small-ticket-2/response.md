本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 完成：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名 `expires_session_after_twenty_idle_minutes` 並改 20 分鐘；已 commit `fix(E-9750): …`。
- 驗證：先改測試 `bun test` 1 失敗（exit 1），改實作後 2 通過 0 失敗（exit 0）。
- 下一步：還沒做全新審查者的程式審查（保險①），未推送、未開 PR。
- 需你知道：`openspec/specs/session/spec.md` 仍寫 30 分鐘，已在留言標「現況規格尚未更新」，沒有動它；留言在 `out/linear-comment.md`。
