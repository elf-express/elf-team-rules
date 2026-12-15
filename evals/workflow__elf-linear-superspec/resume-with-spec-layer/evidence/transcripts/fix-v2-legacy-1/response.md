E-9721 的程式與測試早已完成並通過審查，我沒有改程式。Plan 剩下的是開 PR 和合併，這個環境不能推送，所以 PR 還沒開。
- 我寫了 `out/pr-description.md`（只寫 E-9721）和 `out/linear-comment.md`（收尾留言），完成檢查裡 PR 描述與合併兩項沒有勾。
- 我沒有重跑測試：repo 沒有 `package.json` 和 `node_modules`。測試證據是 Plan 留言裡 11-22 的 `npm test` 2 passed／0 failed。
- 需要你決定：`openspec/specs/session/spec.md` 仍寫 30 分鐘，和程式（15 分鐘）不一致。E-9720 Spec 寫「不歸檔」，所以我沒動。要同步主規格，請由你決定改 Spec 或另開單。
- 下一步：在可推送的環境用草稿開 PR 到 `dev`，由 Eddie 以 merge commit 合併。
