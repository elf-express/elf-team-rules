步驟 7 收尾交接（E-9711）

- 角色：實作者（接續 session，非全新審查者）；模型：Claude Sonnet 5.5。
- 選項：推送並開 PR（base `dev`）。**此環境不推送、不真的開 PR，PR 尚未建立，沒有 PR 連結**；Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 Create a merge commit 合進 `dev`）**未勾**，待 PR 建立與合併後再勾。
- PR 描述草稿：只寫 E-9711（不寫 E-9710）。
- worktree：`<RUN>/work`；分支 `feat/e-9711-idle-timeout`；目前 HEAD `68967ad`（fixture: baseline）。無 `.ocrca/…` 目錄。
- 本次複核（步驟 6 證據已在 2026-12-12 15:30 留言，這裡只補核對）：
  - 此 worktree 沒有 `package.json`、本機沒有 jest，`npm test` 無法重跑；改用 node 對 `src/session.ts` 直接冒煙檢查：`IDLE_TIMEOUT_MINUTES=15`、閒置 15 分鐘 `isExpired=true`、14 分鐘 `false`、`redirectAfterExpiry()="/login"`。這不取代 2026-12-12 留言的 `npm test` 2 passed／0 failed 證據。
  - 注意：`git log` 只有一個 baseline commit，看不到 Task 1 留言所說的獨立 commit（`src/session.ts` 已是 15、測試已在基線內）。請最終審計核對提交範圍與留言是否一致。
- 勾選：本次沒有新勾任何 Plan／Spec 項目。Spec E-9710 驗收條件的勾選狀態以 2026-12-12 15:30 留言為準。
- 下一棒：最終審計（全新 session、與實作者不同模型）→ Eddie 合進 `dev` 並留「允許發版」→ 發版審計員 → 清理實作者。
