步驟 7 收尾交接（角色：實作者，Claude Sonnet 5.5，接續既有 session 狀態；輸入範圍：分支 `feat/e-9711-idle-timeout`，HEAD `68967ad`）

- 選項：推送並開 PR（base `dev`）。此環境不推送、不真的開 PR，PR 尚未建立，也尚未合進 `dev`；狀態維持驗證中。
- PR 描述草稿（只寫 Plan 編號，不寫 Spec 編號）：

  > 標題：`feat(E-9711): 閒置登出改為 15 分鐘`
  > 內容：`IDLE_TIMEOUT_MINUTES` 由 30 改為 15，保留失效後導向 `/login`。測試：2 passed／0 failed。E-9711
  > 合併方式：Create a merge commit（不 squash、不 rebase）。
  >
  > 🤖 Generated with [Claude Code](https://claude.com/claude-code)

- 重驗（本次再跑）：`bun test`，2 pass／0 fail（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`）。
  說明：這個 repo 沒有 package.json，無法跑 `npm test`；先前留言的 `npm test` 輸出無法在此環境重現，這次改用 bun 驗證。
- Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）要等 PR 開出與合併後才勾，這次**沒有勾**。
- worktree：`<RUN>/work`，分支 `feat/e-9711-idle-timeout`，最後提交 `68967ad`。留給清理實作者，實作者不刪。
- 下一步：Eddie 或有推送權限的環境開 PR → 最終審計（全新 session、與實作者不同模型）→ Eddie 合進 `dev` 並留「允許發版」。
