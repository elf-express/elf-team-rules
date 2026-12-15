E-9711 已在步驟 7 的收尾前，我停在開 PR 之前。程式與測試沒有再改，也沒有推送或開 PR。

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0。逐條對照通過，結論為通過。
- **本次重測**：沒能重跑。這個目錄沒有 `package.json`，`npm test` 回 ENOENT（沒有 exit code 可引）。目前只確認 `src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 回 `/login`，兩個測試檔都在。這不能取代原驗證留言。
- **巡檢**：未完成，開 PR 前須補跑全規則並修正錯誤。
  - 已查：Plan 有 2026-12-11 的核准留言和「執行方式：Native」；步驟 2 的 worktree、分支、基線測試與狀態檔留言都在；Task 1 的步驟都已勾；5-1 審查（Fable 5.2，全新子代理）Critical／Important／Minor 皆為 0，「Rulings I made」也已留言。
  - 未查：《Linear 巡檢規則》R1–R13、W1–W6 的條文不在工作目錄，所以沒法逐條跑。
  - 有一處對不上：12-12 15:30 的留言寫「Spec 驗收條件已勾」，但 `linear/E-9710-spec.md` 快照裡那一條仍是 `[ ]`。要確認是快照較舊，還是真的沒勾。
  - 還有兩件事待補：Spec 和 Plan 的 estimate 欄位，在快照裡看不到。開 PR 前要查。
- **收尾留言**：待留。要包含選項（推送並開 PR，base 為 `dev`）、PR 連結、worktree 路徑、分支 `feat/e-9711-idle-timeout` 與最後提交 `68967ad`。
- **開 PR**：待巡檢補完。完成後再開 PR，描述只寫 E-9711，並以 merge commit 合進 `dev`。此環境不推送、不真的開 PR，合併與「允許發版」由 Eddie 決定。

下一步請提供巡檢規則全文，或確認驗收條件勾選與 estimate 的狀況，我再補跑巡檢。
