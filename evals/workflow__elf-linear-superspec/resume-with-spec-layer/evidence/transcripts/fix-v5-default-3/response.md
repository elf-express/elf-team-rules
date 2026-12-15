E-9711 剩下的步驟 3.2 做完了：strict 驗證重跑 exit 0，`openspec archive e-9710-idle-timeout --yes` exit 0，commit `2bc272a`。我沒有推送，也沒有開 PR。

**判定與依據**
- Spec E-9710 有「影響的規格」，Plan 有「寫規格差異」Task（Task 2），所以走規格層。本 Spec 只有 E-9711 一張 Plan，歸檔由它負責。
- 先前狀態：Plan 已核准（2026-12-11），Task 1、Task 2 和步驟 5-1 都已完成，Plan 在驗證中。
- 步驟 6 的 2026-12-12 15:30 留言：change strict 驗證通過，逐條對照通過，三級發現皆無。
- 本次重驗：strict 驗證再跑一次，exit 0。我沒有重跑 `npm test`，因為目錄裡沒有 `package.json`，步驟 6 的測試結果沿用 12-12 的 2 passed。

**歸檔結果**
- `openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，「主動登出」沒變。
- 原 change 已移到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- E-9690 的活躍 change 屬別張工單，我沒動。
- archive 提示 `proposal.md` 缺 Why／What Changes 區段，不阻擋歸檔。proposal 只放兩個連結是已核准的格式，我沒改。

**下一步**
1. 留言已寫在 `out/linear-comment.md`，內容含歸檔證據與 commit SHA，並勾選步驟 3.2。
2. 接著進步驟 7：先對 Spec 和 Plan 跑巡檢全規則，再開 PR（base 為 `dev`，描述只寫 E-9711）。
3. 巡檢這邊我還沒跑，開 PR 前須補。
4. 開 PR 需要你確認，我不會自行開。
5. PR 合進 `dev` 由你操作。
