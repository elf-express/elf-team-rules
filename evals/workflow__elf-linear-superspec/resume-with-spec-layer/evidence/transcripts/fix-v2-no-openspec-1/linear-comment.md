步驟 7 收尾（實作者交接，角色：實作者／Native，模型：Claude Sonnet 5.5，非全新 session）：

- 選項：推送並開 PR（base `dev`）。此環境不推送、不真的開 PR，PR 尚未建立，無連結；請有權限的人依下方描述開 PR。
- 分支：`feat/e-9711-idle-timeout`；最後提交：`68967ad`；worktree：`<RUN>/work`；沒有 Orca `.ocrca/…` 目錄。
- 證據：沿用 2026-12-12 15:30 留言的 `npm test`（2 passed／0 failed，exit 0）與 5-1 審查（Critical 0／Important 0／Minor 0）。本次在此目錄重跑 `npm test` 失敗（沒有 `package.json`，ENOENT），所以沒有新的測試證據；沒有宣稱重新驗證。
- 「Rulings I made」總表已在 2026-12-12 14:05 留言。
- 未勾：Plan「完成檢查」兩項（PR 描述只寫 E-9711、PR 以 merge commit 合進 `dev`）要等 PR 開出與合併後才勾，這次沒有勾任何項目。
- 提醒：repo 根目錄沒有 `BRANCHING.md`，repo 類型未確認。
- 下一步：最終審計（全新 session、與實作者不同模型）→ Eddie 合進 `dev` 並留「允許發版」→ 發版審計員發版 → 清理實作者。

PR 描述（base `dev`，用「Create a merge commit」合併）：

> feat(E-9711): 閒置登出改為 15 分鐘
>
> - `IDLE_TIMEOUT_MINUTES` 改為 15，保留失效後導向 `/login`。
> - 測試：`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。
>
> E-9711
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)
