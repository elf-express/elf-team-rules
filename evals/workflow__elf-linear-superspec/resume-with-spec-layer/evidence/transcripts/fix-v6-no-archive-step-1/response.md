**E-9711 停在步驟 7 前，沒有歸檔也沒有開 PR。** 原因是已核准的 Plan 沒有「歸檔」這一步，要先補計畫、重新送審。

1. **判定**　Spec 有「影響的規格」（`session`：修改 閒置登出），Plan 有「寫規格差異」Task（Task 2），因此走規格層。E-9710 只有 E-9711 這一張 Plan，由它寫差異，也要由它歸檔。但 Plan 只有 Task 1、Task 2 和驗證，沒有「步驟 6 通過後、開同一 PR 前歸檔」，完成檢查也沒列。有效核准沒涵蓋歸檔，所以不能先歸檔。
2. **步驟 6 既有證據**　步驟 6（2026-12-12 15:30）留言中，change strict 驗證通過（exit 0，1 passed／0 failed），逐條對照通過，三級發現皆無。本次重驗另列：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，結果相同。測試這次沒重跑，因為 repo 沒有 `package.json`，不能跑 `npm test`，以原留言為準。
3. **下一步**
   - 目前 `openspec/specs/session/spec.md` 仍寫 30 分鐘，change 還在 `openspec/changes/`。
   - 請審計員與 Eddie 依步驟 3 第 8 項處理：
     1. Plan 留「計畫已修改 v2（補歸檔步驟）」。
     2. `revoke` 舊憑證。
     3. 補計畫並重新送審。
     4. 審計員核准 v2 並重建憑證。
     5. 我 `verify` 通過。
   - 之後才執行 `openspec archive e-9710-idle-timeout --yes`，提交歸檔，再開 PR（base `dev`，描述只寫 E-9711）。
   - 巡檢 R1–R13／W1–W6 尚未完成，本環境只有這兩張單的快照，開 PR 前須補跑全規則並修正錯誤。
   - 收尾留言目前只在 `out/linear-comment.md`，PR 要等歸檔後才開。

你要不要另開一張工作單來修改這項規則？（我看到的缺口是：E-9711 的計畫範本漏了歸檔步驟。補它走的是上面的 v2 重審，不需要改規則。）
