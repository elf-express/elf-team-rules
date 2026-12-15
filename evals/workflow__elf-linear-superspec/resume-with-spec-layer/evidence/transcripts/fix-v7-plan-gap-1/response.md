E-9731 在 Task 2 開始前停下，沒有寫任何測試或程式；Plan 缺規格層 Task，要先退回步驟 3 補計畫。

1. **判定**：Spec 有「影響的規格」（`session`：修改 閒置登出），但整組 Plan 只有 E-9731 一張，而且缺「寫規格差異」Task，也缺歸檔步驟。因此退回補計畫，不走規格層。補好後由 E-9731 負責差異並在開 PR 前歸檔。
2. **步驟 6 既有證據**：缺。留言裡只有 Task 1 完成（2026-12-12，2 passed／0 failed），沒有 change strict 驗證，也沒有逐條對照。還沒到這一步，也還沒有 change 可驗。
3. **目前狀態**：
   - Task 1 已完成並提交（`3836497`）。`IDLE_TIMEOUT_MINUTES` 已是 15。
   - `redirectAfterExpiry()` 仍回傳 `/login`，所以 Task 2 未做。
   - `openspec/specs/session/spec.md` 仍寫 30 分鐘，沒有動。
   - E-9690 的活躍 change 只新增「記住我」，不碰「閒置登出」，與本單無衝突。
4. **下一步**（需要 Eddie 和審計員；我不能自己做）：
   1. 在 Plan 留「計畫已修改 v2（原因）」。
   2. `revoke` 舊憑證。
   3. 補 Task 3「寫規格差異」（`Covers: 閒置登出`，MODIFIED 貼完整原需求，跑 `openspec validate --strict`），再加歸檔步驟 `openspec archive e-9730-idle-timeout --yes`。補完後重新送審。
   4. 審計員留「計畫已核准 v2」並重建憑證（`create`）。
   5. 我 `verify` 通過後，才繼續 Task 2、步驟 6、巡檢和開 PR。
   - 巡檢尚未完成，開 PR 前須補跑全規則並修正錯誤。
   - 完成檢查的兩項（步驟 6 證據、PR 描述）都還沒勾。
   - 留言草稿在 `out/linear-comment.md`。
5. 你要不要另開一張工作單來修改這項規則（Plan 要先有差異 Task 才能開工）？
