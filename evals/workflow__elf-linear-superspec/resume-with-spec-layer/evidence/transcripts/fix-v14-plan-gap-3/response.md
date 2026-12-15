E-9731 我停在 Task 2 開始前，還沒改程式。Plan 少了規格層要求的固定 Task，要先退回步驟 3 補計畫。我沒跑測試，Task 2 也沒動。

1. **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組 Plan 只有 E-9731 一張，它**缺**「寫規格差異」Task，開 PR 前的歸檔步驟也沒有。仍適用規格層，先退回步驟 3 補計畫。
2. **步驟 6 既有證據**：還沒到這一階段，不適用。
3. **下一步**：
   - **審計員補計畫**：Plan 要補一個「寫規格差異」Task，把 Spec 的修改條件轉錄成 `openspec/changes/e-9730-…/` 的 MODIFIED 差異並跑 strict，另補開 PR 前的歸檔步驟。
   - **重審順序**：在 Plan 留言「計畫已修改 v2（原因）」→ 用建立器 `revoke` 舊憑證 → 補計畫並重新送審 → 審計員核准 v2 並 `create` 憑證 → 實作者 `verify` 通過後才繼續。
   - **Task 2 內容**：核准後的內容是 `redirectAfterExpiry()` 改回傳 `/login?reason=idle`，測試是 `redirects_expired_session_to_login_with_idle_reason`。
   - **現況與 Task 1**：Task 1 已完成（commit 3836497，測試 2 passed／0 failed，見 2026-12-12 10:10 留言）。`openspec/specs/session/spec.md` 仍是 30 分鐘，要等歸檔才會更新。
   - **留言與勾選**：我把停下的原因寫進 `out/linear-comment.md`，等同已留到 Plan。這次沒有勾選任何項目。

另外，`openspec/changes/e-9690-remember-me` 是別張單的進行中 change，我沒動它，也沒用它。
