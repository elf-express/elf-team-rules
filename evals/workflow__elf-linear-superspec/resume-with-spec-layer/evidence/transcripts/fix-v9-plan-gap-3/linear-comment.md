**E-9731 續做檢查：停在 Task 2 開始前**

- 判定：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出）；本 Spec 只有 E-9731 一張 Plan，Plan 的 Task 只有 Task 1、Task 2，**沒有固定的「寫規格差異」Task，完成檢查也沒有歸檔步驟**。依 SuperSpec 判定第 3 點，續做前先退回步驟 3 補計畫，不當舊單處理。
- 本次沒有寫測試、沒有改程式，也沒有勾任何步驟。Task 2（步驟 2.1–2.5）維持未勾。Spec 驗收條件維持未勾。
- 需要的重審順序（步驟 3 第 8 項）：Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 實作者 `revoke` 舊憑證 → 補計畫、重做 5 項自審並重新送審 → 審計員留「計畫已核准 v2」並重新 `create` 憑證 → 實作者 `verify` 通過後才繼續 Task 2。
- 建議補入的內容（供修改 Plan 時參考）：
  - 在 Task 2 之後新增「寫規格差異」Task：`openspec/changes/e-9730-<英文短名>/` 只含 `proposal.md` 與 `specs/session/spec.md`；MODIFIED 貼完整原需求「閒置登出」再改為 15 分鐘與 `/login?reason=idle`，兩個 Scenario 同步改；跑 `openspec validate --strict`；以 strict 與逐條對照取代 TDD 五步。
  - 完成檢查加「開 PR 前歸檔：`openspec archive e-9730-<英文短名> --yes`」（本單是唯一一張 Plan，由它歸檔）。
  - Task 1、Task 2 的 `Covers: 閒置登出` 已對應需求名稱，不用改。
- 環境備註：`openspec/changes/e-9690-remember-me/` 是 E-9690 另案的 change，不在本單範圍，沒有動。
