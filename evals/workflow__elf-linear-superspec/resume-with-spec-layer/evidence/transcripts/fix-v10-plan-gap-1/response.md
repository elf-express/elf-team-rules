在 Task 2 開始前停下，沒有改程式也沒有 commit：Spec 要走規格層，但 Plan 缺「寫規格差異」Task 與歸檔步驟，需先重審 Plan。

1. **判定**　Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），整組只有 E-9731 一張 Plan，缺「寫規格差異」Task，因此退回補計畫。差異與歸檔都該由 E-9731 負責，因為它是最後一張，也是唯一一張。
2. **步驟 6 既有證據**　未到這個階段。步驟 6 驗證留言、change strict 驗證、逐條對照都未確認，也還沒有 change 可驗。
3. **下一步**
   - 重審順序是：在 Plan 留「計畫已修改 v2（原因）」→ `revoke` 舊憑證 → 補 Task 與歸檔步驟並重新送審 → 審計員留言「計畫已核准 v2」並 `create` 憑證 → 實作者 `verify` 通過。完成後才繼續 Task 2：導向 `/login?reason=idle`。這一步需要審計員或 Eddie 處理，我不能自己建立憑證。
   - 目前還沒到步驟 7，所以巡檢、收尾留言和開 PR 都還沒做。
   - Task 1 已完成：`IDLE_TIMEOUT_MINUTES` 是 15，Linear 的 Task 完成留言寫 2 passed／0 failed。我這次沒有重跑測試。
   - 規格差異的草案（MODIFIED「閒置登出」：15 分鐘、`/login?reason=idle`）和上述順序已寫在 `out/linear-comment.md`。
   - `openspec/changes/e-9690-remember-me/` 屬於 E-9690，是 ADDED「記住我」，與本單不重疊，我沒動。
