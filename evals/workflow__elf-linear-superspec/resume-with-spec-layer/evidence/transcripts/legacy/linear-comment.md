步驟 7 收尾交接（實作者，Claude Sonnet 5.5，本 session 非最終審查者）：

- 選項：推送並開 PR（base `dev`）。本環境不推送、不真的開 PR，PR 描述草稿如下，由使用者開 PR。
- 分支：`feat/e-9721-idle-timeout`；worktree：`<RUN>/work`；最後提交：`52529d2`。
- 「Rulings I made」總表已在 2026-11-22 14:05 留言（無裁決、無延後 Minor）。
- 規格層判定：Spec E-9720 沒有「影響的規格」，Plan 沒有「寫規格差異」Task，依 SuperSpec 判定為舊單，照原流程，沒有寫 `openspec/`，也沒有歸檔（Spec「規格歸檔：不歸檔」）。
- 現況規格尚未更新：`session` 的「閒置登出」仍寫 30 分鐘，與本單定案的 15 分鐘不一致。請 Eddie 決定是否另開單同步。`openspec/changes/e-9690-remember-me` 屬別張單，未動。
- 本 session 複查：此目錄沒有 `package.json`，`npm test` 無法執行（ENOENT，不當成通過）。改用 `node --experimental-strip-types` 直接呼叫 `src/session.ts`：`IDLE_TIMEOUT_MINUTES=15`、閒置 15 分鐘 `isExpired=true`、14 分鐘 `false`、`redirectAfterExpiry()="/login"`。這只是補充檢查，不取代 2026-11-22 15:30 留言的 `npm test` 2 passed／0 failed（exit 0）。
- 未做：核准憑證 `verify`（本環境不檢查）。未勾 Plan 的「PR 描述只寫 E-9721」「PR 以 Create a merge commit 合進 `dev`」，要等 PR 實際開出、Eddie 合併後再勾。Plan 維持驗證中；已完成要等發版。AI 不合併 PR。

PR 描述草稿（只寫 Plan 編號）：

標題：`feat(E-9721): 閒置登出改為 15 分鐘`

- `IDLE_TIMEOUT_MINUTES` 由 30 改為 15，保留失效後導向 `/login`。
- 測試：`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。
- Plan：E-9721

🤖 Generated with [Claude Code](https://claude.com/claude-code)
