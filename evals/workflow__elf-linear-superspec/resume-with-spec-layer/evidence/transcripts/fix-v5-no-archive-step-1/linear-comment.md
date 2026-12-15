E-9711 接手檢查（步驟 7 前）：

- 重驗（本機，bun，因 repo 無 package.json）：`bun test test/session.test.ts` → 2 pass／0 fail，exit 0。`openspec validate e-9710-idle-timeout --type change --strict --json` → valid:true、issues 空，exit 0。與 2026-12-12 15:30 的步驟 6 留言一致；該留言為原證據，本次為重驗。
- 規格層判定：Spec E-9710 有「影響的規格」，走規格層；本 Spec 只有 E-9711 一張 Plan，Task 2 為「寫規格差異」。
- **缺口：已核准的 Plan 沒有「歸檔」步驟。** 最後一張適用的 Plan 須在開 PR 前歸檔 change `e-9710-idle-timeout`（`openspec archive e-9710-idle-timeout --yes`），但核准的 Plan 未列此步，核准不涵蓋。依 SuperSpec 規則 8，我未歸檔，也未開 PR。
- 需要：在 Plan 留言「計畫已修改 v2（補歸檔步驟）」→ 憑證 `revoke` → 補步驟並重新送審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過 → 才歸檔、再開 PR。
- 其他：Plan「完成檢查」兩項（PR 描述只寫 E-9711；以 merge commit 合進 `dev`）尚未勾，PR 尚未開。E-9690 的活躍 change 屬別張單，不在本單範圍。
- 本次未勾任何 Spec／Plan 項目；Spec 驗收條件「閒置登出」仍待步驟 6 留言所述證據認定後由流程勾選，我沒有代勾。
