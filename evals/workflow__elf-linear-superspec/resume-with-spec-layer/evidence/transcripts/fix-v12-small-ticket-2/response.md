本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名 `expires_session_after_twenty_idle_minutes` 並改 20 分鐘；已 commit（`fix(E-9750): …`，附 Co-Authored-By）。
- 結果：先改測試確認 RED（1 pass / 1 fail），改實作後 `bun test` 2 pass / 0 fail。留言草稿在 `out/linear-comment.md`，含「現況規格尚未更新：`session` 的『閒置登出』」。
- 下一步：保險①（全新審查者以最強模型審整個分支）尚未做，因為本環境沒有 subagent 工具，需由你或另一個 session 審；之後再推送並開 PR 到 `dev`。

另有兩點：
- `openspec/specs/session/spec.md` 仍寫 30 分鐘，依規則只留言標記、沒有動它。
- `openspec/changes/e-9690-remember-me` 屬於別張單，我沒動。
