**E-9731-實作（Native）停工回報：Plan 缺「寫規格差異」Task 與歸檔步驟**

- 現況：Task 1 已完成並留言；準備開始 Task 2 前複查 Plan，未寫任何測試或程式。
- 發現：父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），repo 根目錄有 `openspec/`，屬新流程。本 Plan 是 E-9730 唯一一張 Plan，整組合計沒有固定的「寫規格差異」Task，也沒有「開 PR 前歸檔」步驟（Spec 的「規格歸檔」欄寫明由本單歸檔）。
- 依 SuperSpec 判定第 3、4 點：確認缺漏，停在下一個 Task 開始前，退回步驟 3 補計畫；不先做 Task 2，也不當舊單處理。
- 影響範圍：Task 2 未動；`openspec/` 與 `src/`、`test/` 沒有改動。`openspec/changes/e-9690-remember-me/` 屬 E-9690，與本單無關，不碰。

**建議補進 Plan（待審計員核准後才執行）**
1. 新增固定 Task「寫規格差異」（排在 Task 2 之後）：在 `openspec/changes/e-9730-idle-timeout/` 只建 `proposal.md` 與 `specs/session/spec.md`。以 MODIFIED 貼完整原「閒置登出」需求（含兩個情境），把 30 分鐘改 15 分鐘、導向改 `/login?reason=idle`；跑 `openspec validate --strict`，逐條對照 Spec 的驗收條件。`Covers: 閒置登出`。
2. 在最後一個 Task 之後、開 PR 前加歸檔步驟：`openspec archive e-9730-idle-timeout --yes`，核對現況規格合併，留下歸檔 commit 證據。
3. 完成檢查加一項「規格歸檔已完成」。

**重審程序（步驟 3 第 8 項）**：請 Eddie 或有權限者在 Plan 留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」，`revoke` 舊憑證，送審計員重審；留言「計畫已核准 v2」並重建憑證、實作者 `verify` 通過後，我才從 Task 2 續做。

勾選：本次未勾任何 Spec 或 Plan 項目。
