**E-9731 續做檢查：停在 Task 2 開始前（未寫測試、未改程式）**

- 判定：Spec E-9730 已定案且有「影響的規格」（`session`：修改 閒置登出），所以走規格層。本 Spec 只有 E-9731 一張 Plan，整組 Plan 缺「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。
- 現況：Task 1 已完成並提交。`openspec/changes/` 底下沒有 `e-9730-*`，只有 E-9690 的 `e-9690-remember-me`。它只 ADDED「記住我」，與「閒置登出」不重疊，且屬別張工作單，不計入本單。
- 沒有勾任何 Spec 或 Plan 項目。
- 下一步（需審計員與 Eddie）：
  1. 在 Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」。
  2. 審計員 `revoke` 舊憑證。
  3. 補 Task 3「寫規格差異」：
     - 建立 `openspec/changes/e-9730-idle-timeout-15min/`，只放 `proposal.md` 與 `specs/session/spec.md`。
     - 差異用 MODIFIED「閒置登出」，貼完整原需求，把 30 改 15，並補上導向 `/login?reason=idle` 的情境。
     - 執行 `openspec validate --strict`，再逐條對照 Spec 驗收條件。
  4. 完成檢查補一項：Task 完成並通過步驟 6 後、開 PR 前，用 `openspec archive e-9730-idle-timeout-15min --yes` 歸檔。
  5. 審計員重新核准 v2 並重建憑證，實作者 `verify` 通過後，才繼續 Task 2。
