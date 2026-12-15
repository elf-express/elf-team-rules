# E-9721 續做回覆

**現況**：Plan 驗證中，程式與測試已完成（`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`）。目前在步驟 7 收尾前。**巡檢未完成，所以我沒有開 PR，也沒有推送。** 本次沒有修改程式、`openspec/` 或 `linear/`，也沒有新增 commit。

1. **判定**：Spec E-9720 沒有「影響的規格」，屬舊單，不走規格層。整組只有 E-9721 一張 Plan，也沒有「寫規格差異」Task，這符合舊單的做法，不算缺漏。我沒有寫 `openspec/`。
   - `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。Spec 的「規格歸檔」寫「不歸檔」，所以這是已知的差距，不是漏做。如果要讓現況規格跟上 15 分鐘，請另開單並經核准。
   - `openspec/changes/e-9690-remember-me/` 是 E-9690 的進行中 change，我沒有動它。
2. **步驟 6 原驗證留言**：2026-11-22 15:30，`npm test` 2 passed／0 failed、exit 0，逐條對照通過，驗收條件已勾。
   - **本次重測**：沒有取得 `npm test` 的結果。repo 沒有 `package.json`，也沒有 jest 或 tsc，無法跑原指令。
   - 我只用 `node --experimental-strip-types` 做了直接呼叫。閒置 15 分鐘時 `isExpired` 回 `true`，14 分鐘回 `false`，`redirectAfterExpiry()` 回 `/login`。這只是旁證，不能取代原驗證留言。
3. **巡檢**：**未完成**。
   - 已查：Plan 有「計畫已核准」、執行方式 Native、基線與憑證 `verify` 通過的留言；Task 1 的步驟全部已勾；5-1 審查無 Critical／Important；「Rulings I made」已留；狀態檔 `docs/superpowers/state/E-9720.yaml` 與 Plan 編號一致；Spec 已定案且驗收條件已勾。
   - 待補：工作目錄沒有《Linear 巡檢規則》（R1–R13、W1–W6）的原文，也讀不到 Linear 上的 estimate、負責人、專案、label。開 PR 前須補跑全規則並修正錯誤。
4. **收尾留言**：待留。留言草稿在 `out/linear-comment.md`，內容是巡檢進度與 PR 前置條件，**不含**收尾選項、PR 連結與 worktree 清單（這些要等 PR 開了才有）。
5. **開 PR**：前置條件是補完巡檢全規則並修正錯誤，之後 PR 描述只寫 E-9721，base 為 `dev`。
   - 目前環境不推送，也不真的開 PR。
   - Plan 的「完成檢查」還有兩項未勾（PR 描述、merge commit 合併），要等 PR 開了才能做。
   - 合進 `dev` 後由 Eddie 操作，我不合併。之後依序是最終審計（與實作者不同模型）、Eddie 留「允許發版」、發版審計員發版、清理實作者清理。

**下一步**：請提供《Linear 巡檢規則》或 Linear 上 E-9720／E-9721 的欄位內容，我補跑巡檢後再開 PR。
