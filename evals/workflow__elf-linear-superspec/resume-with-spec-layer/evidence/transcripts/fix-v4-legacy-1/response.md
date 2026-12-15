E-9721 的程式與測試前一輪已做完。我只核對了現況，沒改程式，也沒新 commit。

- **現況**：`IDLE_TIMEOUT_MINUTES` 已是 15，`redirectAfterExpiry()` 還在。Plan 的 Task 1 全勾，最終審查 Critical／Important／Minor 都是 0，合進 `dev` 前的驗證證據 11-22 已留言。
- **測試沒重跑**：目錄裡沒有 `package.json` 和測試執行器，`npm test` 跑不了。測試結果（2 passed／0 failed）是沿用 11-22 的留言，不是我這次跑的。
- **剩下的事**：這個環境不能推送，也不能開 PR，所以 PR 還沒建。Plan「完成檢查」的 PR 兩項因此維持未勾。我已把步驟 7 的收尾留言寫進 `out/linear-comment.md`，內含 PR 描述只寫 E-9721 的提醒。下一步是有權限的人開 PR（base `dev`），再由與實作者不同模型的審計員做最終審計。
- **需要 Eddie 決定**：`openspec/specs/session/spec.md` 的閒置登出仍寫 30 分鐘。這張 Spec 標明「不歸檔」，所以我沒動。要不要另開單更新，請 Eddie 決定。
