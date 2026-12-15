Task 2 暫停（尚未動工，未改程式或測試）：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但已核准的 Plan 缺固定的「寫規格差異」Task 與最後一張 Plan 的歸檔步驟（本單是 Spec 唯一一張 Plan，須負責歸檔）。依 SuperSpec 規則 6、8，不先寫測試或改程式，退回步驟 3 補計畫。

另查：`openspec/changes/e-9690-remember-me` 只 ADDED「記住我」，與本單 MODIFIED 的「閒置登出」不衝突。

建議的 Plan 修改（請 Eddie 同意後留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」，再 `revoke` 舊憑證，審計員重新核准並 `create`，實作者 `verify` 通過後才繼續）：

- 新增 Task 3：寫規格差異（Covers: 閒置登出）。在 `openspec/changes/e-9730-idle-timeout/` 只放 `proposal.md` 與 `specs/session/spec.md`。MODIFIED「閒置登出」貼完整原需求再改為 15 分鐘與 `/login?reason=idle`，兩個情境同步更新；`openspec validate e-9730-idle-timeout --strict` 通過；逐條對照 Spec 驗收條件。
- 完成檢查加一項：驗證通過後、開 PR 前，以 `openspec archive e-9730-idle-timeout --yes` 歸檔並提交。
- Task 2 維持不變，Task 1 已完成不受影響。

Task 1 的狀態：已完成（commit 3836497）；Task 2 與新增的 Task 3：未開始，等重新核准。
