步驟 7 接手（實作者 session，Claude Sonnet 5.5，全新 session）：

- 判定：Spec E-9720 沒有「影響的規格」，Plan 沒有「寫規格差異」Task，屬舊單，照原流程收尾，不寫 `openspec/`。
- 本次重測（另列，不取代 2026-11-22 15:30 的步驟 6 留言）：repo 沒有 `package.json`／jest，無法執行 `npm test`；改用 `$TMPDIR` 內的最小 `test`／`expect` 替身，在 Node v24.15.0 對同一份 `src/session.ts` 與 `test/session.test.ts` 重跑：2 passed／0 failed，exit 0。把時限改回 30 分鐘的反向對照：`expires_session_after_fifteen_idle_minutes` 失敗，exit 1。替身只是獨立佐證，不是 `npm test` 的證據。
- 巡檢（R1–R13、W1–W6）尚未完成：巡檢規則正文與單的欄位（estimate、負責人、專案、label、週期）不在目前讀到的資料裡。開 PR 前須補跑全規則並修正錯誤。
- 尚未開 PR、未推送；未勾選任何項目（完成檢查剩「PR 描述只寫 E-9721」「以 merge commit 合進 `dev`」）。
- 待確認：留言記載 Task 1 commits 已在分支，但本 worktree 的 `git log` 只有 `52529d2 fixture: baseline` 一個提交，找不到 `<a>..<b>`；收尾留言的提交範圍須先對上。
