步驟 7 收尾交接（E-9721，尚未開 PR）

- 角色：實作者（收尾）；模型：Claude Sonnet 5.5；輸入範圍：分支 `feat/e-9721-idle-timeout`，最後提交 `52529d2`。
- 選項：推送並開 PR（base 為 `dev`）。**PR 尚未開**：此環境不推送、不開 PR，所以沒有 PR 連結；Plan 完成檢查的「PR 描述只寫 E-9721」「PR 以 Create a merge commit 合進 `dev`」兩項**不勾**。
- PR 描述草稿（只寫 Plan 編號，不寫 Spec 編號）：

  ```
  feat(E-9721): 閒置登出改為 15 分鐘

  - src/session.ts：IDLE_TIMEOUT_MINUTES 30 → 15，保留 redirectAfterExpiry()
  - test/session.test.ts：expires_session_after_fifteen_idle_minutes、redirects_expired_session_to_login

  Plan：E-9721

  🤖 Generated with [Claude Code](https://claude.com/claude-code)
  ```

- 合併方式：「Create a merge commit」，不 squash、不 rebase（規則 37）。合併由 Eddie 執行，AI 不合併。
- 「Rulings I made」總表已在 2026-11-22 14:05 留言（無裁決、無延後的 Minor）。
- 步驟 6「合進 dev 前」證據已在 2026-11-22 15:30 留言（`npm test`，2 passed／0 failed，exit 0）。本次未重跑：目前目錄沒有 `package.json`，無法在此環境重跑，引用的是該則留言的證據。
- 規格層：Spec E-9720 沒有「影響的規格」一節，視為舊單，照原流程；Plan 沒有「寫規格差異」Task，本單不寫 `openspec/`，Spec「規格歸檔」為「不歸檔」。現況規格尚未更新：`session` 的「閒置登出」仍寫 30 分鐘；`openspec/changes/e-9690-remember-me/` 屬 E-9690，未動。
- 巡檢：**尚未完成**。此環境沒有 R1–R13／W1–W6 完整規則，開 PR 前須補跑全規則並修正錯誤。
- 留給清理實作者（規則 19、36）：worktree `<RUN>/work`、分支 `feat/e-9721-idle-timeout`、最後提交 `52529d2`。實作者不刪。
- 勾選：本則留言未勾任何 Spec 或 Plan 項目（Spec 驗收條件已於 15:30 勾；Plan 完成檢查剩兩項待 PR 完成後再勾）。
