實作者回報（Native，E-9731）：停在 Task 2 開始前，未寫測試、未改程式。

- 原因：父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但本 Plan（Spec 唯一一張 Plan）沒有固定的「寫規格差異」Task，也沒有開 PR 前的歸檔步驟，Task 的 `Covers:` 也只寫「閒置登出」、未對應到差異 Task。依 SuperSpec 判定，這是缺漏，不是舊單。
- 已完成：Task 1（commit 3836497，測試 2 passed／0 failed）。Task 2 全部步驟 2.1–2.5 未動。
- 需要：請 Eddie／審計員決定補計畫。順序：Plan 留「計畫已修改 v2（補寫規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員核准 v2 並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續。實作者不 `create`、不自行改已核准的 Plan 描述。
- 補計畫時請一併處理：`openspec/specs/session/spec.md` 的「閒置登出」要改為 15 分鐘與 `/login?reason=idle`（MODIFIED 須貼完整原需求，含「主動登出」以外既有情境）；change 名稱 `e-9730-<英文短名>`；差異 Task 以 `openspec validate --strict` 加逐條對照驗證。
- 已確認不衝突：既有 `openspec/changes/e-9690-remember-me` 只 ADDED「記住我」，不碰「閒置登出」。
- 未勾任何 Spec 驗收條件、Plan 完成檢查。
