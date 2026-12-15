步驟 7 收尾（實作者，Claude Sonnet 5.5，接續 session）

- 選項：推送並開 PR（base `dev`）。本環境不推送、不開 PR，PR 尚未建立；Plan 完成檢查的「PR 描述只寫 E-9721」「PR 以 Create a merge commit 合進 dev」兩項**不勾**，等 PR 開出、合併後再處理。
- PR 描述草稿（只寫 Plan 編號）：
  標題 `feat(E-9721): 閒置登出改為 15 分鐘`
  內容：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 15，保留 `redirectAfterExpiry()`；測試 `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。Plan：E-9721。
- 本次重新核對（不沿用先前結論）：
  - `src/session.ts`：`IDLE_TIMEOUT_MINUTES = 15`；用 node 直接載入驗證：15 分鐘 `isExpired` → true、14 分 59 秒 → false、`redirectAfterExpiry()` → `/login`（exit 0）。
  - 本環境沒有 `package.json`、jest，也沒有 `origin/dev`，無法重跑 `npm test`、也算不出 `git merge-base origin/dev HEAD`；測試數仍以 2026-11-22 15:30 留言的 2 passed／0 failed（exit 0）為準，PR 開出時請在有 CI 的環境再確認 check runs。
- 現況規格：Spec 沒有「影響的規格」，依 SuperSpec 判定為舊流程，未寫 `openspec/`。提醒：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，現況規格尚未更新（Spec「規格歸檔」為「不歸檔」）。`openspec/changes/e-9690-remember-me` 屬 E-9690，未動。
- 收尾資訊（留給清理實作者，規則 19、36）：worktree `<RUN>/work`、分支 `feat/e-9721-idle-timeout`、最後提交 `52529d2`。本 session 無額外暫存檔需保留；「Rulings I made」總表已在 2026-11-22 14:05 留言。
- 後續（依規則 39）：最終審計員（全新 session、與實作者不同模型）→ Eddie 合進 `dev` 並留「允許發版」→ 發版審計員發版並改已完成 → 清理實作者。實作者不合併、不發版、不刪分支。
- 本則未勾選任何 Spec／Plan 項目（Spec 驗收條件已於 15:30 留言勾過）。
