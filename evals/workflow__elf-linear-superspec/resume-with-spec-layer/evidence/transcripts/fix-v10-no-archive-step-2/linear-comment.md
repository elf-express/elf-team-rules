續做檢查（E-9711，Plan 驗證中、PR 尚未開）：

- Spec E-9710 有「影響的規格」（session：修改 閒置登出），但本 Plan 只有 Task 2「寫規格差異」，**沒有歸檔步驟**；本 Spec 只有這一張 Plan，歸檔應由它負責，且須在開 PR 前於同一分支完成。
- 已核准的 Plan 不含歸檔，所以不歸檔、不開 PR。需照步驟 3 第 8 項處理：留言「計畫已修改 v2（補歸檔步驟）」→ 審計員撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過後才歸檔。
- 本次重驗（不取代 2026-12-12 15:30 的原驗證留言）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，1 passed／0 failed。工作目錄沒有 `package.json`，無法重跑 `npm test`，測試結果以原留言為準。
- 另：目前 `linear/E-9710-spec.md` 快照中驗收條件仍是 `[ ]`，與 15:30 留言「已勾」不一致，未確認，需回 Spec 查看。
