本單是單一開發工作單（改善），不適用 Spec／Plan 兩段式判定。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改 20 分鐘，已 commit（`fix(E-9750): …`）。
- 結果：先只改測試，`bun test` 失敗（1 pass／1 fail）；改程式後 exit 0，2 pass／0 fail。證據與留言已寫在 `out/linear-comment.md`。
- 下一步：
  - 保險①（全新、不同模型的審查者）尚未做，這個 session 沒有派 subagent 的工具，需另開 session 審。
  - 步驟 6 驗證留言：本次實測如上，沒有更早的驗證留言可引用，標「未確認」。
  - 巡檢：只看了工單快照，R1–R13 規則原文取不到，尚未完成。
  - 收尾留言待審查後補，開 PR 的前置是審查與巡檢完成，還沒推送、沒開 PR。
- 需要你注意：`session` 現況規格的「閒置登出」仍寫 30 分鐘，依工單「其他不動」沒改，已在留言標記。
