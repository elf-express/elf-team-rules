步驟 7 前置檢查（實作者，Native）：停在開 PR 之前，未歸檔、未開 PR。

- 現況：Task 1、Task 2、步驟 6「合進 dev 前」驗證都已完成並有留言；Spec E-9710 只有本張 Plan，所以本 Plan 是疊加順序最後一張，開 PR 前須先歸檔 change `e-9710-idle-timeout`（SuperSpec 規則 8）。
- 缺口：已核准的 Plan 沒有列歸檔步驟。Task 2 只有「寫規格差異」（步驟 2.1、2.2），「完成檢查」也沒有歸檔項。規則 8：Plan 未列這一步就停下補計畫重審，不得先歸檔。
- 實作者不自行歸檔、不修改已核准的 Plan 描述、不 `create` 或恢復憑證。

請 Eddie／審計員處理，順序如下：
1. 在 Plan 留「計畫已修改 v2（補歸檔步驟）」
2. 撤銷舊憑證（`revoke`）
3. 補計畫（建議在 Task 2 加一步：`openspec archive e-9710-idle-timeout --yes`，並確認 `openspec/specs/session/spec.md` 的「閒置登出」變為 15 分鐘、「主動登出」不變），重做自審後重新送審
4. 審計員留「計畫已核准 v2」並重建憑證（`create`）
5. 實作者 `verify` 通過後才歸檔，再進步驟 7 開 PR

未勾選任何項目；Plan「完成檢查」的兩項（PR 描述只寫 E-9711、merge commit 合進 `dev`）仍待 PR 階段。
