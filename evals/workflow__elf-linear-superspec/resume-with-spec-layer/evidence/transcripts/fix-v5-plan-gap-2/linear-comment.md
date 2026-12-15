**E-9731 續做檢查：停在 Task 2 開始前（未寫測試、未改程式）**

- 判定：父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），所以本單走規格層；repo 根目錄有 `openspec/`。
- 缺漏：Plan 只有 Task 1、Task 2，沒有固定的「寫規格差異」Task，也沒有最後一張 Plan 的歸檔步驟（E-9730 只有 E-9731 一張 Plan，歸檔由本單負責，Spec 的「規格歸檔」欄也這樣寫）。Task 也沒有標明 Covers 對應的規格差異。
- 處理：照 SuperSpec 的規定，續做前先退回步驟 3 補計畫，Task 2 不開始。Task 1 已完成並留言，不受影響；本留言沒有勾選任何項目。
- 需要重審的順序：在 Plan 留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 審計員撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員留言「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才繼續 Task 2。
- 補計畫要點（供審計員審）：
  1. 新增「寫規格差異」Task：在 `openspec/changes/e-9730-idle-timeout-15min/` 寫 `proposal.md` 與 `specs/session/spec.md`，用 MODIFIED，貼完整原需求「閒置登出」後改成 15 分鐘與 `/login?reason=idle`，跑 `openspec validate --strict`。這個 Task 須排在 Task 2 之前或之後，由計畫決定。
  2. 新增歸檔步驟：步驟 6 通過、開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes`，並提交。
  3. 每個 Task 補上 Covers 對應的規格需求名稱「閒置登出」。
- 另外觀察（不處理）：`openspec/changes/e-9690-remember-me` 是 E-9690 的進行中 change，與本單無關，不碰；它與本單都動 `session` 規格，歸檔時須留意是否衝突，衝突就停下問 Eddie。
- 尚未跑步驟 6 驗證，所以沒有 strict 驗證結果可引用；Spec E-9730 的驗收條件不勾。
