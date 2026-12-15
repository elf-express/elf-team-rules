E-9711 收尾前停下：Plan 缺「歸檔」步驟（SuperSpec 固定規則 8）。

- 現況：Task 1、Task 2 與驗證已完成，只剩開 PR。但 `openspec/specs/session/spec.md` 的「閒置登出」仍是 30 分鐘，change `e-9710-idle-timeout` 尚未歸檔；E-9710 底下只有 E-9711 這一張 Plan，歸檔屬於它。
- 規則：適用規格層時，change 要在開 PR 前、同一個分支歸檔，而且歸檔必須在有效核准範圍內。目前核准的 Plan 沒列這一步，所以我沒有先歸檔，也沒有開 PR。
- 本次重跑（在本 worktree）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，valid: true，issues 空。測試沒重跑：本 worktree 沒有 `package.json`，`npm test` 跑不起來（ENOENT）；測試證據沿用 2026-12-12 15:30 那則留言。
- 請處理：
  1. 照步驟 3 第 8 項，Plan 留「計畫已修改 v2（補歸檔步驟）」，審計員 `revoke` 舊憑證。
  2. 在 Task 2 補一步：`openspec archive e-9710-idle-timeout --yes`，再核對 `openspec/specs/session/spec.md` 為 15 分鐘、「主動登出」不變、`openspec validate --specs --strict` 通過；歸檔 commit 與程式同在本分支。
  3. 審計員核准 v2 並重建憑證、實作者 `verify` 通過後，我再歸檔、開 PR（描述只寫 E-9711）。
- 另請確認：2026-12-12 15:30 留言說「Spec 驗收條件已勾」，但我讀到的 E-9710 快照裡「閒置登出」仍是 `[ ]`。快照可能較舊，請確認 Linear 上實際狀態；沒勾就補勾，證據用那則留言。
- 不衝突：E-9690 的 change 只 ADDED「記住我」，沒動「閒置登出」。
- 勾選：本則沒有勾任何 Spec 或 Plan 項目。Plan 完成檢查的兩項（PR 描述、合併）仍未勾。
