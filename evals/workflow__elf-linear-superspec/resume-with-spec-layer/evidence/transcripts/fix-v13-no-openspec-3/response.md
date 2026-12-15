E-9711 已在步驟 7（收尾）：程式與驗證都做完了，但巡檢沒跑完，所以還不能開 PR。

- 步驟 6 原驗證留言：2026-12-12 15:30，`npm test` 2 passed／0 failed，exit 0，逐條對照通過。巡檢：未完成，工作單資料裡沒有 R1–R13 的規則內容，無法逐條自查；開 PR 前須補跑全規則並修正錯誤。收尾留言：已寫在 `out/linear-comment.md`，但還沒有 PR 連結，開 PR 後再補。開 PR：前置條件是巡檢通過；base 為 `dev`，描述只寫 E-9711，由 Eddie 以 merge commit 合併。
- 本次重測：未能執行。這個目錄沒有 `package.json`、`node_modules` 與 jest，也不能連網安裝，所以上面的測試結果沿用 12-12 的留言，不是我這次跑的。我人工核對了 `IDLE_TIMEOUT_MINUTES = 15`、`redirectAfterExpiry()` 和兩個測試名稱，都與 Plan 一致。
- 需要你決定或補的：① 提供 R1–R13 巡檢規則，或請能讀 Linear 的 session 補跑；② 15:30 留言寫 Spec 驗收條件已勾，但 E-9710 快照仍是未勾，請確認。我沒有勾選或修改任何項目，也沒有新增 commit。
