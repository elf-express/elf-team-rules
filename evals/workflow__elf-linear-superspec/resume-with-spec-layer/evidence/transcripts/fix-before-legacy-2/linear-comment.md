步驟 7 收尾（角色：實作者；模型：Claude Sonnet 5.5；全新 session：是，接續 E-9721；分支 `feat/e-9721-idle-timeout`）

- 接手判斷：Plan 驗證中、PR 尚未開；Task 1 與步驟 5-1、步驟 6「合進 `dev` 前」都已有留言。此 repo 的 Spec 沒有「影響的規格」一節，視為舊單，照原流程，沒有寫 `openspec/`。Spec 寫「不歸檔」，所以不歸檔。
- 重新驗證：這個 worktree 沒有 `package.json` 與 jest，無法重跑 `npm test`，沒有新的測試數字。改用 `node --experimental-strip-types` 直接呼叫 `src/session.ts`：`IDLE_TIMEOUT_MINUTES=15`、閒置 15 分鐘 `isExpired=true`、14 分鐘 `false`、`redirectAfterExpiry()="/login"`。這只是補充檢查，不能取代 2 passed／0 failed 的證據（2026-11-22 15:30 留言）。
- 工作樹乾淨，沒有未提交變更。
- 收尾選項：推送並開 PR（base `dev`）。這個環境不推送、不開真的 PR，所以 PR 尚未建立。
- 擬用的 PR 描述（只寫 Plan 編號）：

  標題：`feat(E-9721): 閒置登出改為 15 分鐘`
  內文：E-9721：`IDLE_TIMEOUT_MINUTES` 由 30 改為 15，保留失效後導向 `/login`。測試：`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。合併方式：Create a merge commit。

- worktree：`<RUN>/work`；分支：`feat/e-9721-idle-timeout`；最後提交：`52529d2`。留給清理實作者，我不刪。
- 完成檢查：「PR 描述只寫 E-9721」「PR 以 Create a merge commit 合進 `dev`」尚未勾，要等 PR 建立與 Eddie 合併。
- 下一步：Eddie 開 PR 並合進 `dev`；之後最終審計（與實作者、5-1 審查者不同模型）、Eddie 留「允許發版」、發版審計員發版。
- 待處理（需 Eddie 看）：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與本單新行為不一致。Spec 已決定不歸檔，所以我沒有改；要不要另開單更新現況規格，請 Eddie 決定。
