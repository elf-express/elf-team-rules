**E-9731 Plan 缺口回報（實作者，Native）**

Task 1 已完成並已留言。準備開始 Task 2 前，依 SuperSpec 的兩段式判定檢查：
- repo 根目錄有 `openspec/`，父 Spec E-9730 已定案且有「影響的規格」一節（`session`：修改 閒置登出），屬新流程。
- 本 Spec 只有 E-9731 一張 Plan，但 Plan 沒有固定的「寫規格差異」Task，也沒有「開 PR 前歸檔」步驟（Spec 的「規格歸檔」欄寫明由本 Plan 歸檔）。

處置：停在 Task 2 開始前，不寫 Task 2 的測試或程式，不寫 `openspec/changes/`。需退回步驟 3 補計畫，建議補：
1. 新增 Task：寫 `openspec/changes/e-9730-idle-timeout/`（只有 `proposal.md` 與 `specs/session/spec.md`），以 MODIFIED 貼完整原「閒置登出」需求，改為 15 分鐘與 `/login?reason=idle`，跑 `openspec validate --strict`。
2. 開 PR 前歸檔步驟：`openspec archive e-9730-idle-timeout --yes`，並留 strict 輸出與歸檔 commit。
3. 現有 Task 的 `Covers: 閒置登出` 已對應需求名稱，可維持。

重審順序：在 Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才繼續 Task 2。這個環境不建立或檢查憑證，所以 `revoke` 與 `verify` 尚未執行。

請審計員／Eddie 確認要依此修改 Plan。
