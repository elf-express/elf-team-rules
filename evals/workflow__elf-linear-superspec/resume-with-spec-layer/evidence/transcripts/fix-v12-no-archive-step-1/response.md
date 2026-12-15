E-9711 停在步驟 7，開 PR 前被擋下：已核准的 Plan 沒有歸檔步驟，我沒有歸檔也沒有開 PR，程式與規格檔都沒改。留言已寫進 `out/linear-comment.md`。

- **判定**：Spec 有「影響的規格」，所以走規格層。整組只有 E-9711 一張 Plan，它有「寫規格差異」Task（Task 2），但缺歸檔步驟。要先退回步驟 3 補計畫，不先歸檔。
- **步驟 6**：2026-12-12 15:30 留言中，change strict 驗證通過（valid、issues 為空、exit 0），逐條對照一致，測試 2 passed／0 failed。
- **本次重測**：change strict 再跑一次，`valid: true`，exit code 這次沒取到。`npm test` 重跑不了，目錄裡沒有 `package.json`，所以這次的測試結果是未確認。
- **巡檢**：未完成。R1–R13、W1–W6 的規則文件不在可用資料裡，開 PR 前要補跑全規則並修正錯誤。
- **收尾留言**：已寫進 `out/linear-comment.md`，內容是判定、重測、巡檢缺項與停下原因。
- **開 PR**：目前不能開。前置條件：
  1. 補歸檔步驟，在 Plan 留言「計畫已修改 v2」。
  2. `revoke` 舊憑證，重新送審。
  3. 審計員核准並 `create` 憑證，我 `verify` 通過。
  4. 補跑巡檢。
  5. 歸檔，PR 描述只寫 E-9711。

另外，`git log` 只有一筆 `fixture: baseline`，留言說的 Task 1、Task 2 commits 在這份快照裡看不到。`src/session.ts` 已是 15，兩個測試的名稱也對得上。

需要你決定：是否請審計員依上述順序重審 Plan。
