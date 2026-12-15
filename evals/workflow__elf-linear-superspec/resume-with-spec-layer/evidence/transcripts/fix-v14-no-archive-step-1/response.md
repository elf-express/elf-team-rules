# E-9711 續做回覆

目前在步驟 7，但**不能開 PR**：Plan 沒有歸檔步驟，change 還沒歸檔。我沒有歸檔，也沒有推送或開 PR。

1. **判定**：Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組只有 E-9711 一張 Plan。它有「寫規格差異」Task（Task 2），但**缺歸檔步驟**。
   - 歸檔要在最後一張適用的 Plan 開 PR 前做。Plan 沒列這一步，已核准的內容就沒涵蓋歸檔，不能先歸檔。
   - 目前 `openspec/specs/session/spec.md` 仍是 30 分鐘，`e-9710-idle-timeout` 還在活躍 change 裡。
2. **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證 exit 0（valid、0 issues），逐條對照「閒置登出」一致，測試 2 passed／0 failed。
   - 本次重測：`openspec validate e-9710-idle-timeout --type change --strict --json` 再跑一次，exit 0、1/1 通過。
   - 測試**本次沒有重跑**：目錄裡沒有 `package.json` 和 `node_modules`，`npm test` 跑不起來。測試結果只引用 12-12 的留言，不當成本次證據。
   - 未確認：Spec 快照裡「修改」那條驗收條件仍是 `[ ]`，但留言說已勾。`git log` 只有 `fixture: baseline`，也看不到留言說的 Task commits。
3. **步驟 7 交接**：
   - 步驟 6 原驗證留言：2026-12-12 15:30，通過。
   - 巡檢：**未完成**。目錄裡沒有 R1–R13／W1–W6 規則原文。我只核對了 Plan、Spec、留言和 change 的一致性，並發現歸檔缺口。開 PR 前須補跑全規則並修正錯誤。
   - 收尾留言：待留，`out/linear-comment.md` 已寫好。收尾留言要列出 worktree 與分支，內容是本目錄和 `feat/e-9711-idle-timeout`，最後提交 `e0db33f`。
   - 開 PR：條件是 ① Plan 補上歸檔步驟並重新核准 ② 歸檔後重跑驗證 ③ 補完巡檢。
     - Plan 修改要走：留言「計畫已修改 v2（原因）」→ `revoke` 憑證 → 補計畫重新送審 → 審計員重新核准並 `create` → 實作者 `verify` 通過。我無法建立或撤銷憑證。
     - PR base 為 `dev`，描述只寫 E-9711，合併用「Create a merge commit」。

**下一步需要你決定**：是否讓審計員重新核准 v2，在 Plan 補「歸檔」步驟？

另外，你要不要另開一張工作單來修改這項規則（歸檔要不要預設列進 Plan 範本）？
