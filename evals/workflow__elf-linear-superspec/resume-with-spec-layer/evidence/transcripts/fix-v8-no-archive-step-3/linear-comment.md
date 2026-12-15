步驟 7 接手檢查（E-9711，2026-12-15）：**停在開 PR 前，未歸檔、未推送、未開 PR。**

- 停下原因：Plan 的 Task 2 只有「寫規格差異」，沒有「歸檔」步驟，完成檢查也沒列。依 SuperSpec 規則 8，歸檔前須確認最後一張適用 Plan 的有效核准涵蓋歸檔；本 Plan 的 2026-12-11 核准沒有涵蓋，所以不得先歸檔。目前 `openspec/changes/e-9710-idle-timeout/` 仍是活躍 change，`openspec/specs/session/spec.md` 仍寫 30 分鐘。
- 需要的流程（步驟 3 第 8 項）：Plan 留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留言「計畫已核准 v2」並 `create` 憑證 → 實作者 `verify` 通過 → 才執行歸檔（`openspec archive e-9710-idle-timeout --yes`）。此時 Plan 描述尚未修改，v2 留言與 `revoke` 都還沒做。
- 本次重驗（不取代 2026-12-12 15:30 的步驟 6 驗證留言）：
  - `openspec validate e-9710-idle-timeout --type change --strict --json` → `valid: true`、issues 空、1 passed／0 failed、exit 0。
  - 測試：**未重跑**。repo 沒有 `package.json`，本機沒有 jest，且不連線，無法重現 `npm test`；測試結果沿用 2026-12-12 15:30 的留言（2 passed／0 failed，exit 0）。以讀程式確認：`IDLE_TIMEOUT_MINUTES = 15`、`redirectAfterExpiry()` 仍回 `/login`。
- 資料不一致：2026-12-12 15:30 留言寫「Spec 驗收條件已勾」，但本次讀到的 E-9710 快照裡「閒置登出」仍是 `- [ ]`。請確認是否真的已勾；本次沒有勾。
- 巡檢（R1–R13、W1–W6）：**未完成**。工作單資料裡沒有《Linear 巡檢規則》全文，無法逐條跑。僅確認：Plan 有核准留言（R13）、狀態檔 `docs/superpowers/state/E-9710.yaml` 已提交、分支名 `feat/e-9711-idle-timeout` 符合規則、change 只含 `proposal.md` 與 `specs/session/spec.md`、Plan 的 Task 都已勾。開 PR 前須補跑全規則並修正錯誤。
- 另：`e-9690-remember-me` 是 E-9690 的活躍 change，屬別張單，不在本單歸檔範圍。
