E-9731 停在 Task 2 開始前：Plan 缺「寫規格差異」Task，需先補計畫重審。未寫測試、未改程式、未 commit；Task 1 維持已完成。

**續做回覆**
1. **判定**：Spec 有「影響的規格」（`session`：修改 閒置登出），整組 Plan（E-9731 是唯一一張）缺「寫規格差異」Task 與開 PR 前的歸檔步驟，因此退回步驟 3 補計畫，不走舊單流程。差異與歸檔都應由 E-9731 負責，因為它是最後一張，也是唯一一張。
2. **步驟 6 既有證據**：未到此階段，省略。
3. **下一步**：
   - 現況：已核准的計畫（2026-12-11）不含差異 Task。Task 1 完成並提交，測試 2 passed／0 failed；Task 2（導向 `/login?reason=idle`）未開始。
   - 重審順序：在 Plan 留「計畫已修改 v2（原因）」→ 撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員重新核准並重建憑證（`create`）→ 我 `verify` 通過後才繼續。我不 `create` 憑證，也不自行改已核准的 Plan。
   - 補計畫內容：固定的「寫規格差異」Task，用 MODIFIED 貼完整原「閒置登出」需求並改成 15 分鐘與 `/login?reason=idle`，通過 `openspec validate --strict` 並逐條對照；歸檔步驟（`openspec archive <change> --yes`）排在步驟 6 之後、開 PR 前。
   - 兩個提醒：`e-9690-remember-me` 只新增「記住我」，與本單不衝突。現行 `redirectAfterExpiry()` 仍回傳 `/login`，這正是 Task 2 要改的。
   - 步驟 7 的交代：原驗證留言、巡檢、收尾留言、開 PR 都還沒到，現在是「缺」。開 PR 要等 Task 2、差異、歸檔與步驟 6 的驗證證據齊備，也要先完成巡檢；我不推送、不真的開 PR。

Plan 留言已寫在 `out/linear-comment.md`，沒有勾任何項目。
