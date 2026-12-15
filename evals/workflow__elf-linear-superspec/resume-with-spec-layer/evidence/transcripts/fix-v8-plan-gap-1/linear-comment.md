**E-9731 實作者回報：停在 Task 2 開始前，Plan 缺規格層 Task，需退回步驟 3**

- 現況：Task 1 已完成（commit 3836497），Task 2 尚未動工；未寫測試、未改程式、未建立 `openspec/changes/`。
- 判定：父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），repo 根目錄有 `openspec/`，所以走規格層。本 Spec 只有 E-9731 一張 Plan，整組 Plan 目前沒有固定的「寫規格差異」Task，也沒有「開 PR 前歸檔」步驟。
- 因此不繼續 Task 2，也不把本單當舊單處理。
- 請審計員處理，順序照步驟 3 第 8 項：Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補計畫重新送審 → 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續。
- 本次沒有建立、檢查或恢復核准憑證，也沒有修改 Plan 描述。

建議補進 Plan 的內容（供審計員審閱，尚未生效）：

1. 新增 Task（排在 Task 2 之後）「寫規格差異」，**Covers:** 閒置登出。
   - 建立 `openspec/changes/e-9730-idle-timeout-15min/proposal.md`，只連結 Spec E-9730 與 Plan E-9731。
   - 建立 `openspec/changes/e-9730-idle-timeout-15min/specs/session/spec.md`，用 `## MODIFIED Requirements` 貼完整的「閒置登出」原需求再修改：30 分鐘改 15 分鐘；失效後首次存取受保護頁面導向 `/login?reason=idle`；兩個 Scenario 同步改。
   - 執行 `openspec validate e-9730-idle-timeout-15min --strict`，逐條對照 Spec 驗收條件，結果留言。
   - 這個 Task 不套 TDD 五步，以 strict 驗證與逐條對照取代。
2. 完成檢查新增：「開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes`，歸檔 commit 與 PR 同一分支」。
3. 注意：`openspec/changes/e-9690-remember-me/` 屬 E-9690，與本單無關，不動。
4. 估點與 Task 數（3 個）仍在建議範圍內。

未勾任何 Spec 或 Plan 項目。
