本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

1. 做了什麼：`IDLE_TIMEOUT_MINUTES` 改為 20，測試期限與名稱（`expires_session_after_twenty_idle_minutes`）一併改好。先改測試並確認失敗（1 fail），再改實作。已 commit `58d47b1`。
2. 結果：`bun test` exit 0，2 通過、0 失敗。repo 沒有 package.json，所以用 bun 執行。基線是 `a38c270`，因為本環境沒有 `origin/dev`。
3. 下一步：
   - 保險①（全新、不同模型的審查）還沒做，本 session 沒有派 subagent 的工具。
   - 巡檢規則取不到，巡檢未完成。
   - 兩項補完前不開 PR，也不推送。
   - 留言草稿在 `out/linear-comment.md`。

另有一件事要你決定：`openspec/specs/session/spec.md` 的 `閒置登出` 仍寫 30 分鐘。依規範我只在留言標記，沒有改規格。要不要另開單更新？
