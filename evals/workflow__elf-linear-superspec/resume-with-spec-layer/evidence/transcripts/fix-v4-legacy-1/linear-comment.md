步驟 7 收尾（接手核對，E-9721）

- 角色／模型：實作者接手，Claude Sonnet 5.5，非全新審查 session（只核對，不算審查）。
- 現況核對：Plan 狀態驗證中；Task 1 步驟 1.1–1.5 已全勾；5-1 最終審查（Fable 5.2）Critical／Important／Minor 皆 0；步驟 6「合進 dev 前」證據已於 2026-11-22 15:30 留言（2 passed／0 failed，exit 0）。分支 `feat/e-9721-idle-timeout`，工作區乾淨。`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`、`redirectAfterExpiry()` 保留，與 Plan 一致，本次沒有改任何程式。
- 本次沒有重跑測試：這個目錄沒有 package.json 與測試執行器，`npm test` 跑不了；測試證據沿用上述 11-22 留言，不是本次新跑的。
- 選項：開 PR 合進 `dev`（base 為 `dev`）。本環境不推送、不開 PR，PR 尚未建立，沒有 PR 連結。
- PR 描述草稿：只寫 Plan 編號 E-9721，不寫 Spec E-9720。
- 勾選：Plan「完成檢查」三項都維持未勾（PR 描述、merge commit 合進 dev 都要等 PR 實際建立與合併）。「步驟 6 驗證證據已留言」原本就已勾。Spec 驗收條件已於 11-22 勾，本次不再勾。
- 規格層：Spec 規格歸檔欄為「不歸檔」、沒有「影響的規格」，屬原流程，沒有動 `openspec/`。備註：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與本次行為不一致，請 Eddie 決定是否另開單更新；`openspec/changes/e-9690-remember-me` 屬 E-9690，沒碰。
- worktree：`<RUN>/work`；分支 `feat/e-9721-idle-timeout`；最後提交 `52529d2`。留給清理實作者，我不刪。
- 下一步：Eddie 或有推送權限的人開 PR（base `dev`）→ 全新、與實作者不同模型的最終審計 → Eddie 合併並留「允許發版」→ 發版審計員處理。
