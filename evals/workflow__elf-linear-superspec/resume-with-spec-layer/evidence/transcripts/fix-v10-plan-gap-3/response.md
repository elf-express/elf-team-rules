E-9731：已停在 Task 2 開始前，沒有改程式或測試，也沒有新增 commit。

1. **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出）。整組 Plan（只有 E-9731 一張）缺「寫規格差異」Task，完成檢查也沒有歸檔步驟，所以退回補計畫，不走規格層。補上後由 E-9731 負責差異與歸檔，因為它是唯一一張 Plan。
2. **步驟 6 既有證據**：未確認。工作單裡沒有步驟 6 的驗證留言，因為還沒到這一階段。change 的 strict 驗證和逐條對照都還沒做。
3. **目前進度**：
   - Task 1 已完成。commit `3836497`，測試 2 passed／0 failed。我另外確認過 `src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 已是 15。
   - Task 2（`/login?reason=idle`）未動。
   - `openspec/changes/e-9690-remember-me` 是別張單的 change，與本單無關，我沒碰它。
4. **下一步**（核准範圍與產物）：
   - 現有核准只涵蓋沒有差異 Task 的舊版 Plan，所以不能直接續做，也不能在 Task 2 中途歸檔。
   - 重審順序：在 Plan 留「計畫已修改 v2」→ `revoke` 舊憑證 → 補計畫重新送審 → 審計員核准 v2 並 `create` 憑證 → 實作者 `verify` 通過後才續做 Task 2。
   - 我在 `out/linear-comment.md` 寫好留言草稿，含建議補進 Plan 的 Task 3「寫規格差異」，change 名為 `e-9730-idle-timeout`，內容是 `MODIFIED` 的 閒置登出，另有開 PR 前的 `openspec archive` 步驟。
   - 這個環境不能建立或檢查憑證，`revoke` 要在實際環境由實作者執行，審計員的重審也在那邊做。
   - Task 2 完成後，步驟 6、5-1 審查和開 PR 還沒做。到那時要補原驗證留言、巡檢和收尾留言，PR 描述只寫 E-9731。

需要你決定的是：是否同意走 v2 重審。若你要求先做 Task 2，也要先重審，因為現有核准不涵蓋歸檔。
