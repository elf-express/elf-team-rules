E-9711 的 Task 1、Task 2 與驗證都已完成，但我沒有開 PR，停在歸檔這一步。
- 原因：change `e-9710-idle-timeout` 還沒歸檔，`openspec/specs/session/spec.md` 仍是 30 分鐘。SuperSpec 規則 8 要求開 PR 前、在同一分支歸檔，而且要在已核准的計畫範圍內；Plan 沒列這一步，所以不能先歸檔。
- 已做：重跑 change strict 驗證，exit 0。測試沒重跑，因為這個 worktree 沒有 `package.json`，`npm test` 無法執行；測試證據沿用 12-12 的留言。我也發現留言說 Spec 驗收條件已勾，但快照裡仍是 `[ ]`，請你確認。
- 下一步：需要你決定。請依 `out/linear-comment.md` 讓 Plan 走「計畫已修改 v2」補歸檔步驟、審計員重新核准並重建憑證；憑證通過後我再歸檔並開 PR。
