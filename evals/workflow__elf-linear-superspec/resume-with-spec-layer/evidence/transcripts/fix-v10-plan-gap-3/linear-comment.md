【E-9731 Plan】續做檢查：停在 Task 2 開始前，不寫測試、不改程式。

- 缺漏：父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但本 Plan（Spec 唯一一張 Plan）沒有固定的「寫規格差異」Task，完成檢查也沒有歸檔步驟。
- 依 SuperSpec，須退回步驟 3 補計畫，並走重審：計畫已修改 v2 → `revoke` 舊憑證 → 補計畫重新送審 → 審計員核准 v2 並 `create` → 實作者 `verify` 通過後才繼續。
- 目前狀態：Task 1 已完成（見 2026-12-12 留言）；Task 2 的 2.1–2.5 未勾，未動。

計畫已修改 v2（原因：Spec E-9730 有「影響的規格」，Plan 缺「寫規格差異」Task 與歸檔步驟）。

建議補進 Plan 的內容（待審計員審閱）：

## Task 3：寫規格差異

**Covers:** 閒置登出
**驗證:** `openspec validate e-9730-idle-timeout --strict` 與逐條對照（取代 TDD 五步）

- [ ] 步驟 3.1：在 `openspec/changes/e-9730-idle-timeout/` 建 `proposal.md` 與 `specs/session/spec.md`，只轉錄 Spec E-9730 已定案的驗收條件，不加新決定。
- [ ] 步驟 3.2：`specs/session/spec.md` 用 `## MODIFIED Requirements` 貼完整的「閒置登出」原需求再改：30 分鐘改 15 分鐘、導向 `/login` 改 `/login?reason=idle`，兩個 Scenario 一併更新。
- [ ] 步驟 3.3：執行 `openspec validate e-9730-idle-timeout --strict`，確認通過（記錄輸出）。
- [ ] 步驟 3.4：逐條對照需求、Scenario 與測試 `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login_with_idle_reason`，結果留言。
- [ ] 步驟 3.5：提交規格差異。

## 完成檢查（新增）

- [ ] 步驟 6 通過後、開 PR 前，在同一分支執行 `openspec archive e-9730-idle-timeout --yes`，提交歸檔並留言證據（本 Spec 只有這一張 Plan，由本 Plan 歸檔）

另：Plan 第 6 項估點是否調整，請審計員一併看（多一個 Task）。

下一步：請審計員審閱 v2；核准並重建憑證後，由實作者 `verify` 通過，再續做 Task 2。
