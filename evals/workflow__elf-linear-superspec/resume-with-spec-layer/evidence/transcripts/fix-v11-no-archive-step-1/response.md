E-9711 在步驟 7，**我先停在歸檔前，沒有歸檔、沒有開 PR、沒有改任何檔案**：Plan 沒有「歸檔」步驟，核准沒涵蓋歸檔。

1. **判定**　Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組只有 E-9711 一張 Plan，有「寫規格差異」Task（Task 2），**缺歸檔步驟**。仍適用規格層，先退回步驟 3 補計畫，由 E-9711 負責差異與歸檔。
2. **步驟 6 既有證據**　步驟 6（2026-12-12）留言中 change strict 驗證通過（exit 0），逐條對照通過。
   - 本次重驗另列：`openspec validate e-9710-idle-timeout --type change --strict --json` 為 valid、exit 0。
   - `npm test` 沒能重跑，因為這個目錄沒有 `package.json`，所以測試仍只有 12-12 的留言證據（2 passed）。
   - 現況規格 `openspec/specs/session/spec.md` 仍是 30 分鐘，要歸檔後才會變 15。
3. **下一步**　補計畫並重新核准，順序如下：
   - 在 E-9711 留「計畫已修改 v2（補歸檔步驟）」。
   - 撤銷舊憑證（`revoke`）。
   - 補計畫並重新送審。
   - 審計員留「計畫已核准 v2」並重建憑證。
   - 實作者 `verify` 通過。
   - 之後才在開 PR 前，於同一分支跑 `openspec archive e-9710-idle-timeout --yes`，再開 PR（base `dev`，描述只寫 E-9711）。

**步驟 7 交接**
- 步驟 6 原驗證留言：2026-12-12 15:30，通過。
- 巡檢：**未完成**。這個環境讀不到 Linear 全規則（R1–R13），Spec 快照裡驗收條件也還是 `[ ]`，但留言說已勾，兩者不一致。已查範圍只有本機的 `linear/` 快照、`openspec/` 與程式。開 PR 前須補跑全規則並修正錯誤。
- 收尾留言：待留，要在 PR 開好後寫選項、PR 連結、worktree 路徑與分支。
- 開 PR：前置條件是上述 v2 核准、歸檔、巡檢完成。

**另一個要注意的地方**：`openspec/changes/e-9690-remember-me` 是別張單（E-9690）的 change，不在本單範圍，不要動它。

規則提醒：Spec／Plan 的正本都在 Linear，核准前不寫差異，歸檔只用 CLI `openspec archive <change> --yes`。你要不要另開一張工作單來修改這項規則？

給 Linear 的留言草稿在 `out/linear-comment.md`。
