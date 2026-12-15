接續檢查（E-9731，分支 `feat/e-9731-idle-timeout`）：停在 Task 2 開始前，未寫測試、未改程式。

發現：Spec E-9730 有「影響的規格」（session：修改 閒置登出），屬規格層新流程；但已核准的 Plan 只有 Task 1、Task 2，缺少固定的「寫規格差異」Task，也沒有「步驟 6 通過後、開 PR 前歸檔」的步驟（Spec 的「規格歸檔」寫明由本單歸檔）。依 SuperSpec 規則，不能照現有 Plan 往下做，也不能當舊單處理。

擬補的內容（待 Eddie 同意後，由 Plan 負責的 session 改 Plan 描述）：
- 新增 Task 3「寫規格差異」：在 `openspec/changes/e-9730-idle-timeout-15min/` 只寫 `proposal.md`（Markdown 連結指回 E-9730、E-9731）與 `specs/session/spec.md`，用 MODIFIED 貼完整原「閒置登出」需求，30 分鐘改 15 分鐘、導向改 `/login?reason=idle`，兩個 Scenario 同步更新；跑 `openspec validate e-9730-idle-timeout-15min --type change --strict --json`，與 Spec 驗收條件逐條對照。不走 TDD 五步。
- Task 1、2 加 `Covers: 閒置登出` 已有；差異 Task 引用 `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login_with_idle_reason`。
- 完成檢查加一項：步驟 6 通過後、開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes`，記錄命令、退出碼、歸檔 commit。

下一步：請 Eddie 決定是否同意補入。同意後須留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」、`revoke` 舊憑證、審計員重新核准並 `create`、實作者 `verify` 通過，才繼續 Task 2。

另註：Task 1 已完成（commit 3836497，基線與 Task 測試 2 passed／0 failed，見前一則留言）；Plan 上步驟 1.1–1.5 已是勾選狀態，本次沒有新增勾選。
