本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

E-9750 已實作並 commit（8305109）：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘。先確認測試失敗（1 通過／1 失敗），改完後 `bun test` exit 0，2 通過／0 失敗。專案沒有 package.json，所以用 bun 內建 runner。

未完成與需要你決定：
- 保險①（全新、不同模型的審查者審整個分支）還沒做。這個環境派不了 subagent，開 PR 前要補。
- `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依規定我只標記、沒改，說明在 `out/linear-comment.md`，要不要另開單更新由你決定。
- 沒有推送，也沒有開 PR。
