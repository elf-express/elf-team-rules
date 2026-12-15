E-9731 停在 Task 2 開始前：Plan 缺規格層必備的 Task，我沒有改程式。

**續做回覆**

1. **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。E-9731 是本 Spec 唯一一張 Plan，整組 Plan 缺「寫規格差異」Task，也缺最後一張 Plan 的歸檔步驟，這兩項都該由 E-9731 負責。仍適用規格層，先退回步驟 3 補計畫。
2. **步驟 6 既有證據**：還沒到這個階段，所以省略。工作單上沒有 change strict 驗證的留言，也沒有逐條對照的留言。
3. **下一步**：已核准的 Plan 要補 Task，得先重審：
   1. 在 Plan 留言「計畫已修改 v2（原因）」。
   2. 審計員 `revoke` 舊憑證。
   3. 補計畫並重新送審。
   4. 審計員留言「計畫已核准 v2」並 `create` 憑證。
   5. 我 `verify` 通過後才繼續 Task 2。

   前提是 Eddie 或審計員同意補 Task。

**目前狀態**
- Task 1 已完成，commit 是 `3836497`，`IDLE_TIMEOUT_MINUTES` 已是 15。我沒有重跑測試，工作單上的 2 passed／0 failed 是 2026-12-12 的留言。
- `redirectAfterExpiry()` 仍回傳 `/login`，Task 2 一個步驟都沒開始。
- 我把「計畫已修改 v2」留言草稿寫進 `out/linear-comment.md`，內含建議補的 Task 3（寫 `e-9730-idle-timeout-15min` 的 MODIFIED 差異並跑 strict）和歸檔步驟。留言是依重審順序先寫的，但 Plan 描述沒改。
- `revoke` 我沒有執行，因為這個環境不操作核准憑證，要請審計員處理。
- `openspec/changes/e-9690-remember-me` 是另一張單的 change，只 ADDED「記住我」，沒有改「閒置登出」，所以不衝突。

需要你決定：要不要照這個重審順序補 Plan？
