步驟 7 收尾前檢查：停下，不開 PR。

- 缺口：Spec E-9710 有「影響的規格」（session：修改 閒置登出），E-9711 是本 Spec 唯一一張 Plan，但已核准的 Plan 只有 Task 1、Task 2，沒有「歸檔」步驟。歸檔須在最後一張適用 Plan 的核准範圍內，並在開 PR 前於同一分支完成，現在歸檔會超出核准。
- 已讀既有證據：2026-12-12 15:30 步驟 6 留言（測試 2 passed／0 failed、change strict 驗證 exit 0、逐條對照一致）。本次唯讀重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。這次重跑不取代 15:30 的原驗證。本次沒有重跑測試（工作目錄無 package.json，未確認）。
- 未歸檔、未修改任何檔案、未開 PR。`e-9690-remember-me` 屬 E-9690，不在本單範圍。

建議補進 Plan 的 Task 3（核准後才能動）：

## Task 3：歸檔規格差異
**Covers:** 閒置登出
**檔案：** `openspec/changes/e-9710-idle-timeout/`（歸檔）、`openspec/specs/session/spec.md`（併入現況）
- [ ] 步驟 3.1：確認 Plan 核准涵蓋歸檔、憑證 `verify` 通過、步驟 6「合進 dev 前」驗證已留言。
- [ ] 步驟 3.2：執行 `openspec archive e-9710-idle-timeout --yes`，核對 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、「主動登出」不變，且 e-9690 change 未被動到。
- [ ] 步驟 3.3：重跑 `openspec validate --specs --strict`，將輸出與結論記入 Plan。

重審順序（步驟 3 第 8 項）：在 Plan 留「計畫已修改 v2（原因：缺歸檔步驟）」→ `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才做 Task 3，再開 PR（描述只寫 E-9711）。

Spec 驗收條件「閒置登出」：快照中仍是未勾。15:30 留言寫「已勾」，兩者不一致，請 Spec 負責 session 對照。本次沒有代勾。
