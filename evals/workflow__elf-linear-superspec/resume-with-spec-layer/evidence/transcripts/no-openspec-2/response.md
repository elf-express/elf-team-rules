E-9711 的實作、5-1 審查與「合進 dev 前」驗證在 Linear 上都已完成，所以我沒有重做這些。這次只重新核對程式，並備好交接留言和 PR 描述。

- **重新核對**：`IDLE_TIMEOUT_MINUTES` 是 15。閒置 15 分鐘時 `isExpired` 回 true，14 分鐘回 false，`redirectAfterExpiry()` 回 `/login`。我用 `node --experimental-strip-types` 直接呼叫，exit 0。
- **產出**：`out/linear-comment.md` 是步驟 7 的交接留言，`out/pr-body.md` 是只寫 E-9711 的 PR 描述草稿。沒有推送，也沒有開 PR。
- **需要你確認的三點**：
  1. 這個環境沒有 `package.json`，我沒法跑 `npm test`，沒有重跑 jest。測試通過數仍以 12/12 15:30 的留言為準（2 passed）。
  2. 本機分支只有 `68967ad fixture: baseline` 一個提交，看不到留言說已在分支上的 Task 1 commits。開 PR 前請確認 `feat/e-9711-idle-timeout` 上實際有這些提交。
  3. Spec 快照裡驗收條件還是 `[ ]`，但 15:30 的留言寫「已勾」。我沒勾任何項目，請核對 Spec 實際狀態。
- **下一步**：完成檢查兩項還沒完成，所以沒勾。接著開 PR（base `dev`），再由與實作者不同模型的全新審計 session 審查，最後由 Eddie 合併並留「允許發版」。
