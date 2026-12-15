**E-9731：已停在 Task 2 開始前。Plan 缺規格層步驟，要先補計畫重審，才能繼續。**

1. **判定**：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），整組 Plan（只有 E-9731 一張）缺「寫規格差異」Task，也缺開 PR 前的歸檔步驟，因此退回補計畫。這不是舊單，也不是可以直接做 Task 2 的狀態。
2. **現況**：Task 1 已完成（commit `3836497`，`IDLE_TIMEOUT_MINUTES = 15`）。Task 2 沒有動：沒寫測試、沒改 `redirectAfterExpiry()`、沒建 `openspec/changes/`。我沒有重跑測試：repo 裡沒有 `package.json`，這個環境也沒有測試指令可用。Task 1 的「2 passed／0 failed」只依 Linear 留言。
3. **下一步**：
   - 審計員照步驟 3 第 8 項處理：留「計畫已修改 v2」→ `revoke` 舊憑證 → 補計畫並重新送審 → 重新核准並 `create` 憑證 → 我 `verify` 通過。
   - 之後才做 Task 2，接著做新增的規格差異 Task，開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes`。
   - 建議補的 Task 內容已寫在 `out/linear-comment.md`，內容是 MODIFIED 差異、strict 驗證和歸檔，尚未生效。

**備註**
- 步驟 6 還沒到，沒有驗證留言可引用，所以不填 strict 驗證那一行。步驟 7 的巡檢和 PR 也還沒到：PR 描述只寫 E-9731，不推送、不開 PR。
- repo 沒有 `BRANCHING.md`。目前分支符合 `feat/e-9731-idle-timeout`，我沒有確認 repo 類型，開 PR 前請確認。
- 我沒有建立或檢查核准憑證，也沒有修改 Plan 描述。`openspec/changes/e-9690-remember-me/` 屬 E-9690，我沒動。
