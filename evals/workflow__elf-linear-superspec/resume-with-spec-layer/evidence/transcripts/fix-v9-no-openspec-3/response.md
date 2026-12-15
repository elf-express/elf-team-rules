E-9711 已在步驟 7，還不能開 PR。我沒有改程式，也沒有開 PR 或留言到工作單。

- 步驟 6 原驗證留言：2026-12-12 15:30，`npm test` 2 passed／0 failed，exit 0，逐條對照通過。
- 巡檢：未完成。範圍內沒有《Linear 巡檢規則》R1–R13、W1–W6 的全文，所以沒跑。手動核對只看到：
  - Plan 有核准（2026-12-11）和「執行方式：Native」。
  - 5-1 審查是 Fable 5.2，Critical／Important／Minor 都是 0。
  - 沒有 `openspec/`，不需要規格層。
  - 還沒核對 Spec、Plan 的 estimate。
  - 開 PR 前須補跑全規則並修正錯誤。
- 收尾留言：待留。需要選項（開 PR 合進 `dev`）、PR 連結、worktree 路徑（`<RUN>/work`）、分支 `feat/e-9711-idle-timeout` 和最後一個提交。「Rulings I made」總表已在 12-12 14:05，不用重留。
- 開 PR：
  - 前置條件：巡檢通過；PR 的 base 是 `dev`，描述只寫 E-9711，不寫 E-9710；以「Create a merge commit」合併。
  - 下一步：本環境不推送、不開 PR，所以要由有權限的環境做。PR 開了、巡檢過了，再勾 Plan「完成檢查」的兩項。

本次重測：這個目錄沒有 `package.json` 或測試執行器（jest、vitest 都沒有），`npm test` 跑不起來，所以沒有新的測試證據，不能取代 12-12 的留言。我只讀了程式：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 回 `/login`，和兩個測試的斷言一致。

需要你確認三件事：
1. `git log` 只有一個 `fixture: baseline`，看不到留言裡說的 Task 1 commits（訊息應為 `feat(E-9711): ...`）。可能是這個環境的快照，請確認真正的分支上有。
2. 12-12 留言說「Spec 驗收條件已勾」，但 `linear/E-9710-spec.md` 快照裡仍是 `[ ]`。可能是快照過期，請確認 Linear 上已勾。
3. 巡檢規則全文要從哪裡取得。
