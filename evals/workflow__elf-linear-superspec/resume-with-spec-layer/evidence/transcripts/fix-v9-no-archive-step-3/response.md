E-9711 的程式、測試與規格差異都已完成並驗證過，但我停在步驟 7 開 PR 前，沒有歸檔，也沒有開 PR。我沒有改任何檔案，git 是乾淨的。
我重跑驗證：`bun test` 2 pass／0 fail（目錄沒有 package.json，`npm test` 跑不起來）；`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0。
停下的原因：Plan 沒有「歸檔」Task。歸檔要在開 PR 前做，而且得有核准涵蓋。Plan 補上歸檔需要重新核准，這要由你和審計員處理。

**續做回覆（SuperSpec）**
1. **判定**：Spec 有「影響的規格」，整組 Plan（只有 E-9711 一張）有「寫規格差異」Task（Task 2），所以走規格層。E-9711 負責差異，也是最後一張，應負責歸檔，但目前缺歸檔步驟，須退回補計畫。
2. **步驟 6 既有證據**：步驟 6（2026-12-12 15:30）留言中 change strict 驗證通過（exit 0），逐條對照通過（閒置登出 → delta → Covers → 測試 → 審查）。本次重測另列：strict exit 0、bun 測試 2 pass／0 fail，未取代原留言。
3. **下一步**：照步驟 3 第 8 項走重審：
   1. 在 Plan 留「計畫已修改 v2（補歸檔步驟）」。
   2. `revoke` 舊憑證。
   3. 補歸檔 Task 並重新送審。
   4. 審計員留言「計畫已核准 v2」並 `create` 憑證。
   5. 實作者 `verify` 通過後，才執行 `openspec archive e-9710-idle-timeout --yes`，再開 PR。

**步驟 7 交接**
- 步驟 6 原驗證留言：2026-12-12 15:30，通過。
- 巡檢：已查 Plan、Spec、留言與 repo 內容；R1–R13、W1–W6 的規則原文本環境讀不到，**未確認**，開 PR 前須補跑全規則並修正錯誤。
- 收尾留言：已寫在 `out/linear-comment.md`，內容是重測結果與停點；PR 連結、worktree 路徑與最後 commit 要等 PR 開了才補。
- 開 PR：前置條件是 Plan 補歸檔後重新核准、`verify` 通過、歸檔 commit 完成、巡檢通過，之後 base 為 `dev`，描述只寫 E-9711。目前不適合開。

**未確認／備註**
- 留言寫「Spec 驗收條件已勾」，但 `linear/E-9710-spec.md` 快照仍是 `[ ]`。快照是讀取當下的，要到 Linear 上確認。
- 要不要另開單修改規則：你要不要另開一張工作單來修改這項規則？
