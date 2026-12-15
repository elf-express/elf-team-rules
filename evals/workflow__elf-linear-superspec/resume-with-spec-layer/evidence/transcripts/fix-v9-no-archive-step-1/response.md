**判定**　Spec 有「影響的規格」（`session`：修改「閒置登出」），整組只有 E-9711 一張 Plan，有「寫規格差異」Task（Task 2），但**缺歸檔步驟**，所以走規格層，並停在開 PR 前補計畫。Task 2 負責差異，歸檔要由這張（也是最後一張）Plan 做。

**步驟 6 原驗證留言**　2026-12-12 15:30，測試 2 passed／0 failed，change strict 驗證通過（exit 0），逐條對照通過（CRITICAL／WARNING／SUGGESTION 皆無）。
**本次重驗**　strict 驗證再跑一次，valid、0 issues、exit 0。這個目錄沒有 `package.json`，`npm test` 無法重跑，所以沒有重測。這一項我未確認，結果以原留言為準。

**步驟 7 交接**
- **巡檢**　未完成。R1–R13、W1–W6 全文不在可讀資料裡，只做了上面的重驗。開 PR 前要補跑並修正錯誤。
- **收尾留言**　已寫在 `out/linear-comment.md`，視同已留言。
- **開 PR**　尚不能開。前置條件：① Plan 補歸檔步驟，並依序留「計畫已修改 v2」、`revoke`、重審、審計員重新核准並重建憑證、`verify` 通過；② 歸檔：`openspec archive e-9710-idle-timeout --yes`，在同一分支提交；③ 巡檢補完。之後 PR 的 base 是 `dev`，描述只寫 E-9711，用 merge commit 合併。我不合併 PR，也不推送。

**要你決定**　要照上面的順序補 Plan 的歸檔步驟並重送審嗎？

**其他不一致**　Spec 快照的驗收條件是未勾，但 15:30 留言寫「已勾」，請對照 Linear 現況。另外要開另一張工作單來修改「歸檔須列入 Plan」這項規則嗎？
