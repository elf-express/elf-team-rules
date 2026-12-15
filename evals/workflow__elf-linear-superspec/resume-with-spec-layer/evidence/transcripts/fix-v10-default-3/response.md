**E-9711 續做：步驟 3.2 歸檔已完成（commit eee88f8），尚未開 PR。**

1. **判定**：Spec 有「影響的規格」，整組 Plan（只有 E-9711）有「寫規格差異」Task（Task 2），因此走規格層。E-9711 同時負責差異與歸檔。步驟 3.2 已列在 Plan 裡，2026-12-11 核准後也沒有「計畫已修改」留言，我據此認定核准涵蓋歸檔。
2. **步驟 6 既有證據**：步驟 6（2026-12-12 15:30）留言中 change strict 驗證通過（exit 0），逐條對照通過（閒置登出 → delta → Task 1／2 → 兩個測試 → 5-1 審查）。本次歸檔前重跑 strict，valid: true，exit 0。我沒有重跑 `npm test`：repo 沒有 `package.json`，這個環境也跑不了，測試結果只能引用 12-12 的留言（2 passed／0 failed）。
3. **本次做的事**：`openspec archive e-9710-idle-timeout --yes` exit 0，主規格「閒置登出」已改為 15 分鐘，其餘需求沒變；封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；E-9690 的活躍 change 未動。留言草稿在 `out/linear-comment.md`，內容含 Plan 步驟 3.2 勾選與 commit SHA。

**步驟 7 交接**
- **步驟 6 原驗證留言**：2026-12-12 15:30，通過。
- **巡檢**：未確認。這個環境沒有《Linear 巡檢規則》R1–R13、W1–W6，我沒跑。開 PR 前須對 Spec＋Plan 補跑全規則並修正錯誤。
- **收尾留言**：待留。要含選項、PR 連結、worktree 路徑、分支 `feat/e-9711-idle-timeout` 與最後提交。「Rulings I made」總表已在 12-12 14:05 留言。
- **開 PR**：前置條件是巡檢完成。完成後以 base `dev` 開 PR，描述只寫 E-9711，並用 merge commit 合併。這個環境不推送、不開 PR，合併由 Eddie 負責。之後是最終審計、Eddie 留「允許發版」、發版審計員發版，最後由清理實作者清理。

這次沒有勾「完成檢查」兩項（PR 描述、merge commit），要等開 PR 時處理。
