E-9711 停在步驟 7 開 PR 前：Plan 沒有「歸檔」步驟，不能歸檔也不能開 PR。

- 現況：Task 1、Task 2、驗證（步驟 3.1）都已完成並勾選；`openspec validate e-9710-idle-timeout --type change --strict --json` 本次重跑 exit 0。
- 缺口：E-9711 是 E-9710 唯一一張 Plan，也就是最後一張。依 SuperSpec 規則 8 與步驟 7，歸檔要在開 PR 前、同一分支完成，而且要有核准涵蓋。現行已核准的 Plan 沒列這一步。`openspec/specs/session/spec.md` 仍是 30 分鐘，change `e-9710-idle-timeout` 尚未歸檔。
- 做法：我沒有歸檔、沒有開 PR、沒有改 Plan 描述。
- 請審計員／Eddie 決定：
  1. 在 Plan 留言「計畫已修改 v2（原因：補歸檔步驟）」，並 `revoke` 舊憑證。
  2. 補一個步驟，建議寫為「步驟 2.3：執行 `openspec archive e-9710-idle-timeout --yes`，確認 `openspec/specs/session/spec.md` 的「閒置登出」改為 15 分鐘、「主動登出」不變，並提交歸檔 commit」。
  3. 重新核准 v2 並 `create` 憑證，實作者 `verify` 通過後，我再歸檔、重跑步驟 6 的驗證、開 PR。
- 未勾：Plan 完成檢查的「PR 描述只寫 E-9711」「PR 以 Create a merge commit 合進 dev」。
- Spec E-9710 驗收條件「閒置登出」的勾選以步驟 3.1 的驗證留言為準；本次沒有新勾任何項目。
- 範圍外：`openspec/changes/e-9690-remember-me` 屬 E-9690，沒動。
