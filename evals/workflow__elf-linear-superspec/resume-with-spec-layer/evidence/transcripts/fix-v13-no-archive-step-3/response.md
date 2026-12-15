E-9711 停在步驟 7 開 PR 之前，這次沒有歸檔、沒有開 PR，也沒有改任何檔案。原因是 Plan 沒有寫歸檔步驟（見下方「判定」）。

- **判定**：Spec 有「影響的規格」，所以走規格層。整組 Plan（E-9710 底下只有 E-9711 一張）有「寫規格差異」Task（Task 2），但缺歸檔步驟。E-9711 同時負責寫差異和歸檔。仍適用規格層，先退回步驟 3 補計畫。
- **步驟 6 既有證據**：步驟 6 2026-12-12 15:30 留言中，change strict 驗證 exit 0（passed 1／failed 0），逐條對照通過（「閒置登出」對應 Task 1、Task 2 與兩個測試），測試 2 passed／0 failed。
- **本次重測**：我重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，結果 exit 0、passed 1／failed 0。測試沒能重跑，目錄裡沒有 `package.json` 或測試執行器，`node --test` 因為沒有 `test` 全域而失敗。所以測試結果只有留言裡的紀錄，這次沒有獨立驗證。
- **收尾交接**：
  - 步驟 6 原驗證留言：2026-12-12 15:30，通過。
  - 巡檢：未完成。本機沒有 Linear 巡檢規則，我只看了本地的 Spec、Plan 與留言快照，確認 Plan 有「計畫已核准」留言。其餘規則和 estimate 都是「未確認」，開 PR 前須補跑全規則並修正錯誤。
  - 收尾留言：待留。
  - 開 PR：目前不能開。前置條件有兩個：Plan 要先補歸檔步驟並重新核准，巡檢也要補完。
- **缺口**：Plan 的 Task 1、Task 2、驗證只有改程式、寫差異和驗證，沒有 `openspec archive e-9710-idle-timeout --yes` 這一步。依 SuperSpec 規則 8，歸檔要有有效核准涵蓋，才能在 PR 前歸檔。Plan 核准於 2026-12-11，沒有涵蓋歸檔，所以我不能先歸檔。
- **另一個疑點**：`git log` 只有一個 `fixture: baseline`，沒有留言說的 Task 1、Task 2 commits。`src/session.ts` 在基線就已經是 15 分鐘，`openspec/changes/e-9710-idle-timeout/` 也已存在。我看不出這兩個 Task 的 commits 在哪，標為「未確認」，請確認。

## 下一步，需要你和審計員處理

1. 在 Plan 留言「計畫已修改 v2（補歸檔步驟）」，再由有權限的人 `revoke` 舊憑證。我沒有碰憑證。
2. 補一個歸檔步驟，例如「步驟 4.1：`openspec archive e-9710-idle-timeout --yes`，在開 PR 前同分支提交」。
3. 審計員重新核准 v2 並重建憑證，我再 `verify` 通過後才歸檔。
4. 歸檔後 `openspec/specs/session/spec.md` 的閒置時限會從 30 變 15，這是預期結果。E-9690 的活躍 change 與本單無關，不動。
5. 歸檔後補巡檢、留收尾留言，才能開 PR（描述只寫 E-9711，用 merge commit 合進 `dev`）。

我已把以上說明寫成 `out/linear-comment.md`。
