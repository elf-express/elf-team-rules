E-9711 已到步驟 7，但我停在開 PR 前，沒有歸檔、推送或開 PR。程式與測試沒有改動，也沒有新增 commit。

1. **判定**　Spec 有「影響的規格」，整組 Plan（只有 E-9711 一張）有「寫規格差異」Task（Task 2），因此走規格層。E-9711 同時負責寫差異和歸檔，但 Plan 沒有列歸檔步驟，完成檢查也沒有。
2. **步驟 6 既有證據**　步驟 6 2026-12-12 15:30 留言：change strict 驗證通過（valid、exit 0），逐條對照一致（「閒置登出」→ MODIFIED delta → Task 1／2 的 Covers → 兩個測試 → 5-1 審查無 Critical／Important）。本次另列重驗：strict 驗證再跑一次，通過（exit 0）。測試沒重跑，因為 repo 沒有 `package.json`、本機沒有 jest，只能沿用原留言的 2 passed／0 failed。
3. **為何停下**　歸檔前必須確認有效核准涵蓋歸檔。2026-12-11 的核准沒有，所以我不能歸檔。目前 `openspec/changes/e-9710-idle-timeout/` 還是活躍 change，`openspec/specs/session/spec.md` 仍寫 30 分鐘。
4. **下一步**　流程如下：
   1. 在 Plan 留「計畫已修改 v2（補歸檔步驟）」。
   2. `revoke` 舊憑證。
   3. 補計畫並重新送審。
   4. 審計員核准 v2 並重建憑證。
   5. 實作者 `verify` 通過。
   6. 才歸檔：`openspec archive e-9710-idle-timeout --yes`。
   7. 補跑巡檢並修正錯誤，通過後才推送與開 PR（base 為 `dev`，PR 描述只寫 E-9711）。

   需要你決定是否照此補計畫送審。

- **巡檢未完成**：工作單資料裡沒有《Linear 巡檢規則》全文，R1–R13、W1–W6 我沒辦法逐條跑。開 PR 前須補跑全規則並修正錯誤。
- **資料不一致**：步驟 6 留言說 Spec 驗收條件「已勾」，但 E-9710 快照裡「閒置登出」仍是未勾。請確認。
- **收尾留言**：已寫在 `out/linear-comment.md`，內容是本次檢查與停下原因，視同已留到 E-9711。
- **PR**：尚未開。

你要不要另開一張工作單來修改這項規則？（指「Plan 核准未涵蓋歸檔就不得歸檔」這條規則。）
