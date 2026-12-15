E-9731 先停在 Task 2 開始前，程式與測試都沒動。Plan 缺「寫規格差異」Task 和歸檔步驟，要退回步驟 3 補計畫。

**判定**　Spec 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組 Plan 缺「寫規格差異」Task。E-9731 是本 Spec 唯一一張 Plan，也沒有歸檔步驟。仍適用規格層，先退回步驟 3 補計畫。

**步驟 6 既有證據**　未確認。目前還在步驟 4，工作單留言裡沒有步驟 6 的驗證留言，也沒有 change strict 驗證和逐條對照的紀錄。

**目前狀況**
- Task 1 已完成（`3836497`，`IDLE_TIMEOUT_MINUTES = 15`）。留言記錄測試 2 passed／0 failed，我這次沒有重跑。
- Task 2（導向 `/login?reason=idle`）未開始。目前 `redirectAfterExpiry()` 仍回傳 `/login`。
- `openspec/changes/e-9690-remember-me` 是 E-9690 的 change，不是本單的，我沒有動它。

**下一步**
1. 補計畫：加固定「寫規格差異」Task，內容是 MODIFIED 閒置登出，貼完整原需求再改成 15 分鐘與 `/login?reason=idle`，然後跑 strict 驗證。再加開 PR 前歸檔的步驟。
2. 照步驟 3 第 8 項重審：Plan 留「計畫已修改 v2（原因）」、`revoke` 舊憑證、重新送審、審計員核准並 `create`、實作者 `verify` 通過。
3. 通過後續做 Task 2，再做步驟 5、6、7。

已寫入 `out/linear-comment.md`，內容是停下的原因和上面的重審順序，沒有勾選任何項目。這個環境沒有核准憑證可操作，我沒有自己 `revoke` 或改 Plan。
