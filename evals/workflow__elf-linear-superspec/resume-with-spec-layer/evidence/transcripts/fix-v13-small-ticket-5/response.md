E-9750 已改完並 commit：`IDLE_TIMEOUT_MINUTES` 30→20，測試改名為 `expires_session_after_twenty_idle_minutes`。先改測試看到失敗（1 通過／1 失敗），改實作後 2/2 通過。

- **判定**：本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層，所以沒有動 `openspec/`。`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，我已在 `out/linear-comment.md` 標註「現況規格尚未更新」。
- **還沒做**：保險①需要全新的最強模型審查者審整個分支，我這個 session 派不了 subagent，審查結果未確認。證據留言已寫在 `out/linear-comment.md`，保險②「合進 dev 前」那段只有測試輸出。
- **下一步**：請另派審查者審分支。審查過後依巡檢全規則自查，再推送並對 `dev` 開 PR（PR 描述只寫 E-9750）。目前尚未推送、未開 PR。
- **需要你決定**：現況規格的 30 分鐘要不要另開單更新？規則沒有明定，我先照慣例標記後繼續。
