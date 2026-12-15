**E-9731-實作（Native，Task 2 開工前檢查）**

計畫已修改 v2（Plan 缺「寫規格差異」Task 與歸檔步驟）

- 依據：Spec E-9730 有「影響的規格：`session`：修改 閒置登出」，repo 根目錄有 `openspec/`，但 Plan 只有 Task 1、Task 2，沒有固定的「寫規格差異」Task，也沒有歸檔步驟。這是計畫缺漏（SuperSpec 兩段式判定第 3 點），不是舊單。
- 影響：核准憑證需 `revoke`，v2 重新核准、憑證重建並 `verify` 通過前，我停止實作。Task 2 尚未動工，程式與測試沒有新增變更。
- 建議補進 Plan（請審計員審）：
  - Task 3：寫規格差異。`Covers:` 閒置登出。寫 `openspec/changes/e-9730-idle-timeout/proposal.md` 與 `specs/session/spec.md`，用 `## MODIFIED Requirements` 貼完整原「閒置登出」需求，30 分鐘改 15 分鐘，失效後導向 `/login?reason=idle`，兩個情境同步改寫。只轉錄 Spec 已定案的驗收條件，不加新決定。驗證：`openspec validate e-9730-idle-timeout --strict` 通過，並逐條對照 Spec 驗收條件。
  - 完成檢查加一項：開 PR 前在同一分支執行 `openspec archive e-9730-idle-timeout --yes`，核對 `openspec/specs/session/spec.md` 已併入 15 分鐘版本，歸檔 commit 與 strict 輸出留言。
  - Task 1、Task 2 內容不變。
- 待確認：`openspec/changes/e-9690-remember-me/` 是 E-9690 的 change，不在本單範圍，不碰。
- 已完成狀態：Task 1 已勾（commit `3836497`）；本則不勾任何新項目。
