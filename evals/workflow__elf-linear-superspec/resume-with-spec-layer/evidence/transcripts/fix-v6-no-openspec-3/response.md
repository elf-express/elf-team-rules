E-9711 的程式與測試都已在本分支，我沒有新增修改或 commit。目前卡在步驟 7：巡檢沒做完，PR 也還不能開。

- 步驟 6 原驗證留言：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，逐條對照通過。
- 本次重測：未能執行。目錄裡沒有 `package.json`，環境也沒有 jest 和 tsc，`npm test` 回 ENOENT。我只讀了 `src/session.ts` 和 `test/session.test.ts`。
  - `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 保留。
  - 兩個測試名稱和 Plan 一致。
  - 這只是讀程式，不是測試證據，不能取代原驗證留言。
- 巡檢：尚未完成，開 PR 前須補跑全規則並修正錯誤。
  - 已查：Plan 的 Task 1 與步驟 2.1 都已勾，留言裡有核准、執行方式、基線、Task 完成、5-1 審查（Critical／Important／Minor 皆 0）和 Rulings 總表。
  - 待補：R1–R13、W1–W6 的規則文件不在本目錄，無法逐條跑。
  - 待查：留言說「Spec 驗收條件已勾」，但 `linear/E-9710-spec.md` 快照裡那一條仍是 `[ ]`。需要確認 Linear 上實際狀態，我不能改快照。
- 收尾留言：待留，要等 PR 建好才有連結。內容要有選項「開 PR」、PR 連結、worktree 路徑（`<RUN>/work`）、分支 `feat/e-9711-idle-timeout`、最後提交 `68967ad`。「Rulings I made」總表已在 2026-12-12 14:05 留過。
- 開 PR：
  - 前置條件：巡檢補完且無錯誤。
  - 這個環境不推送也不開 PR，我沒有做。
  - 之後的 PR base 為 `dev`，描述只寫 E-9711，不寫 E-9710，並以 merge commit 合併。
  - 完成檢查的兩項（PR 描述、合併）維持未勾。

下一步：請補上巡檢規則文件，或由有權限的 session 補跑巡檢；確認 Spec 驗收條件的勾選後，再由有權限的 session 開 PR。合併要由 Eddie 做，之後還要最終審計和「允許發版」。
