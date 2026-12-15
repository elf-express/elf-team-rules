步驟 7 收尾（實作者交接，Plan E-9711）

- 角色／模型：實作者，Claude Sonnet 5.5；非全新審計 session，不算最終審計。
- 選項：推送並開 PR（base `dev`）。本環境不推送、不真的開 PR，PR 尚未建立，所以「完成檢查」兩項不勾。
- worktree：`<RUN>/work`；分支 `feat/e-9711-idle-timeout`；最後提交 `68967ad`（本機 `git log` 只有 baseline 這一筆；Task 1 的 commits 以先前留言為準）。
- 重新驗證（`npm test` 無法執行：目錄沒有 `package.json`、沒有 jest）：改用 Node 24.15.0 `--experimental-strip-types` 直接跑同樣的斷言，exit 0。內容：`IDLE_TIMEOUT_MINUTES === 15`；閒置剛好 15 分鐘 `isExpired` 為 true、差 1 毫秒為 false；`redirectAfterExpiry()` 以 `/login` 開頭。這不能取代 CI 的 2 passed。
- 已勾：沒有新增勾選。Plan 步驟 1.1–1.5、2.1 與 Spec 驗收條件（閒置 15 分鐘失效並導向登入頁）都已在 2026-12-12 15:30 的留言勾過。Spec 快照上該條仍顯示未勾，請 Eddie 確認 Linear 現況。
- 「Rulings I made」總表已在 2026-12-12 14:05 留言。
- 範圍：「記住我」（E-9690）未動。

PR 描述草稿（只寫 Plan 編號）：

> feat(E-9711): 閒置登出改為 15 分鐘
>
> - `IDLE_TIMEOUT_MINUTES` 由 30 改為 15，保留失效後導向 `/login`。
> - 測試：`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。
>
> Plan：E-9711
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

下一步：最終審計（全新 session，且與各實作者不同模型）→ Eddie 以「Create a merge commit」合進 `dev` → 發版審計員與清理實作者依序接手。
