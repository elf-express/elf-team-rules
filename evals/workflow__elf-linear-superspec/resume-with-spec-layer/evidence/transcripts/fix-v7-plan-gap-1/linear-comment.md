Task 2 開始前停下（Native，E-9731）：Plan 缺規格層 Task，未寫任何測試或程式。

- 判定：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），本 Spec 只有 E-9731 一張 Plan，但 Plan 沒有「寫規格差異」Task，也沒有歸檔步驟（Spec「規格歸檔」寫明由本單在開 PR 前歸檔）。依 SuperSpec 規則退回步驟 3 補計畫，不當舊單處理。
- 沒動：Task 2 未開始（步驟 2.1–2.5 仍未勾）；未寫 `openspec/changes/e-9730-*`；`openspec/specs/` 未動。Task 1 已完成並已有留言，不受影響。
- 建議補入 Plan（待審計員審）：新增 Task 3「寫規格差異」，`Covers: 閒置登出`，在 `openspec/changes/e-9730-idle-timeout/` 只寫 `proposal.md` 與 `specs/session/spec.md`（MODIFIED：貼完整原需求，30→15 分鐘、導向 `/login?reason=idle`），跑 `openspec validate --strict`；另在開 PR 前加歸檔步驟 `openspec archive e-9730-idle-timeout --yes`。
- 重審順序：本單留「計畫已修改 v2（原因）」→ `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續 Task 2。實作者不 `create`。
- 另查：E-9690 的活躍 change 只 ADDED「記住我」，不碰「閒置登出」，與本單無衝突。
