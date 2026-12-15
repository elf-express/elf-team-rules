步驟 7 收尾交接（E-9721，狀態維持驗證中）

- 角色／模型：實作者，Claude Sonnet 5.5，接續 session（本 session 沒有重派審查者）。輸入範圍：分支 `feat/e-9721-idle-timeout`（目前 HEAD `52529d2`），尚未推送、PR 尚未開（本環境不推送、不真的開 PR）。
- 進度對照：Task 1 步驟 1.1–1.5 已勾；步驟 5-1 最終審查（Critical 0／Important 0／Minor 0）與步驟 6「合進 dev 前」驗證已在 2026-11-22 留言。本次讀 `src/session.ts` 與 `test/session.test.ts`，內容與 Plan 一致（`IDLE_TIMEOUT_MINUTES = 15`、兩個測試名稱與斷言相符）。
- 本次沒有重跑測試：工作目錄沒有 `package.json` 與測試執行器，也不連線安裝，所以沒有新的 exit code；測試證據仍以 2026-11-22 15:30 那則為準。
- PR 描述草稿（只寫 E-9721，不寫 E-9720）見 `out/pr-description.md`。
- 完成檢查本次**不勾**：「PR 描述只寫 E-9721」要等真的 PR 開出後確認；「以 Create a merge commit 合進 dev」由 Eddie 合併。
- 規格層：E-9720 Spec 沒有「影響的規格」、規格歸檔欄寫「不歸檔」，視為舊流程，不寫 `openspec/`。提醒：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與本單的 15 分鐘不一致，請 Eddie 決定是否另開單更新（`openspec/changes/e-9690-remember-me` 屬 E-9690，未動）。
- 下一步：Eddie（或有推送權限的人）開 PR（base `dev`）；之後最終審計（與實作者不同模型）→ Eddie 合併 → 「允許發版」→ 發版審計員處理。實作者不合併、不發版、不清理 worktree。
