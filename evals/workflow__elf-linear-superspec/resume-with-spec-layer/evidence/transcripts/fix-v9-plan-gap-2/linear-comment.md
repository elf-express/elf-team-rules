接手 E-9731（Native）。Task 1 已完成（commit 3836497，測試 2 passed／0 failed）。

在 Task 2 開始前停下，未寫測試、未改程式：
- Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。
- 本 Spec 只有 E-9731 一張 Plan，但 Plan 沒有固定的「寫規格差異」Task，也沒有「開 PR 前歸檔」步驟。Task 1、2 的 `Covers:` 只對應程式與測試。
- 這是計畫缺漏，不是舊單。已核准的計畫不能直接補。

需要審計員與 Eddie 處理，順序如下：
1. 在 Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」。
2. 用建立器 `revoke` 撤銷舊憑證。
3. 補計畫（內容見下）並重新送審。
4. 審計員留「計畫已核准 v2」並重建憑證。
5. 實作者 `verify` 通過後才繼續 Task 2。

建議補的內容（交審計員審）：
- 新增 Task：寫規格差異。在 `openspec/changes/e-9730-idle-timeout-15min/` 建 `proposal.md` 與 `specs/session/spec.md`，用 MODIFIED 貼完整原需求「閒置登出」再改 30→15 分鐘、導向 `/login?reason=idle`。驗證用 `openspec validate --strict` 加逐條對照，不走 TDD 五步。
- 歸檔步驟：Task 全部完成、步驟 6 通過後，開 PR 前執行 `openspec archive <change> --yes`。
- 未動 `openspec/changes/e-9690-remember-me/`，它屬於 E-9690。

尚未勾選任何 Spec 驗收條件或 Plan「完成檢查」項目。
