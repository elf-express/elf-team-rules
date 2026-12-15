計畫已修改 v2（原因：父 Spec E-9730 有「影響的規格」（session：修改 閒置登出），走規格層；但目前 Plan 只有 Task 1、Task 2，缺固定的「寫規格差異」Task 與最後一張 Plan 的歸檔步驟。E-9731 是本 Spec 唯一一張 Plan，兩者都須由本單負責）

實作者狀態：
- 已停在 Task 2 開始前，未寫 Task 2 的測試、未改 `redirectAfterExpiry()`；Task 1 已完成（commit `3836497`），不受影響。
- 舊核准憑證須由審計員 `revoke`；本環境不操作核准憑證，尚未執行，請審計員處理。實作者只 `verify`，不 `create`。
- 本留言只記錄狀態，未改 Plan 描述（`linear/` 為快照）。

建議補入 Plan 的內容（供審計員重新審）：
1. 新增「Task 3：寫規格差異」：`Covers: 閒置登出`；在 `openspec/changes/e-9730-idle-timeout-15min/` 只建 `proposal.md`（連到 Spec E-9730、Plan E-9731）與 `specs/session/spec.md`。差異用 `## MODIFIED Requirements`，貼完整原「閒置登出」需求（含兩個情境）再改為 15 分鐘與 `/login?reason=idle`；跑 `openspec validate e-9730-idle-timeout-15min --strict` 並逐條對照 Spec 驗收條件。此 Task 以 strict 驗證與逐條對照取代 TDD 五步。
2. 歸檔步驟：步驟 6 通過後、開 PR 前，在同一分支執行 `openspec archive e-9730-idle-timeout-15min --yes`，並留 commit 與輸出為證據；「完成檢查」加一條對應項目。
3. 另有一項需決定：現有測試 `redirects_expired_session_to_login` 只斷言 `startsWith("/login")`，Task 2 步驟 2.1 要新增的測試才是 `/login?reason=idle`，兩者並存不衝突，是否保留由審計員於審查時決定。

未勾選任何 Spec 或 Plan 項目。
