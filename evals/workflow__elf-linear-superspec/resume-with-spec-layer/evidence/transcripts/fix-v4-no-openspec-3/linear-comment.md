步驟 7 收尾交接（E-9711）

- 角色：實作者（Claude Sonnet 5.5，接續既有 session 的收尾）。選項：推送並開 PR（base 為 `dev`）。
- 本次沒有再改程式。分支 `feat/e-9711-idle-timeout` 上 `src/session.ts` 已是 `IDLE_TIMEOUT_MINUTES = 15`，並保留 `redirectAfterExpiry()`（回傳 `/login`）。`test/session.test.ts` 有兩個對應測試。
- 這個環境沒有 `package.json`，也不連線，所以我沒有重跑 `npm test`。測試證據沿用 2026-12-12 15:30 的留言（2 passed／0 failed，exit 0）。
- 工作目錄：`<RUN>/work`；分支：`feat/e-9711-idle-timeout`；最後提交：`68967ad`（`git log` 只看得到這一個 fixture baseline 提交）。
- PR：本環境不推送也不開 PR，所以還沒有 PR 連結。PR 描述草稿如下，只寫 Plan 編號，不寫 Spec 編號：

  > feat(E-9711): 閒置登出改為 15 分鐘
  >
  > E-9711：`IDLE_TIMEOUT_MINUTES` 由 30 改為 15，保留失效後導向 `/login`。測試：`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。
  >
  > 🤖 Generated with [Claude Code](https://claude.com/claude-code)

- 完成檢查：「PR 描述只寫 E-9711」與「PR 以 Create a merge commit 合進 dev」兩項**沒有勾**。PR 還沒開，合併要由 Eddie 做。
- 勾選：這次沒有新勾任何項目。Plan 的 Task 1 與步驟 2.1 先前已勾。
- 待確認：2026-12-12 15:30 的留言說 Spec 驗收條件已勾，但我讀到的 Spec 快照裡那一條還是 `[ ]`。這可能只是快照較舊，請 Eddie 看一下 Linear 上的實際狀態。我沒有代勾。
- 下一步：Eddie 或有推送權限的人開 PR 並合進 `dev`，再走最終審計、「允許發版」、發版與清理。清理實作者要照規則 36 跑 `release-cleanup`。
