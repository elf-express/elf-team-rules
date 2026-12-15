E-9731 先停在 Task 2 開始前，沒寫測試也沒改程式。Plan 缺「寫規格差異」Task，要退回步驟 3 補計畫重審。

1. **判定**　Spec E-9730 有「影響的規格」（`session` 修改 閒置登出），但 Plan E-9731 缺「寫規格差異」Task，也缺歸檔步驟。本 Spec 只有這一張 Plan，所以兩者都歸它，因此退回補計畫，不當舊單處理。
2. **步驟 6 既有證據**　缺。還沒進歸檔階段，也沒有步驟 6 驗證留言。現有證據只有 Task 1 完成留言（2026-12-12，測試 2 passed／0 failed），change strict 驗證和逐條對照都沒做。
3. **下一步**　重審順序依步驟 3 第 8 項。這個環境不建立也不檢查核准憑證，我沒做 `revoke`、`create`、`verify`，這幾步還沒執行。
   1. 在 Plan 留「計畫已修改 v2」。留言草稿在 `out/linear-comment.md`，內含擬補的 Task 3 和歸檔步驟。
   2. `revoke` 舊憑證。
   3. 補計畫並重新送審。
   4. 審計員核准 v2 並重建憑證。
   5. 實作者 `verify` 通過後，才做 Task 2（`redirects_expired_session_to_login_with_idle_reason`）、Task 3 和歸檔。
   - Task 2 的測試名稱與斷言維持原樣。
   - 步驟 7 的巡檢還沒跑。開 PR 前要補跑全規則，並歸檔 `e-9730-idle-timeout`。
   - 既有的 `openspec/changes/e-9690-remember-me` 屬 E-9690，我沒動。
