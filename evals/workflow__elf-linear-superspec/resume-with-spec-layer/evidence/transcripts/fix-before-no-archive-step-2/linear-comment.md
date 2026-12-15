接手 E-9711 續做：Task 1、Task 2、步驟 6「合進 dev 前」驗證都已有留言紀錄，本次沒有改程式、規格或 Plan。

本次重新確認：
- `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- 工作樹乾淨；`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 為 15，`redirectAfterExpiry()` 保留。
- 本機沒有 `package.json`，`npm test` 無法執行（ENOENT），所以沒有重跑測試；測試證據仍是 2026-12-12 15:30 那則留言。

卡在歸檔，不往下做：
- SuperSpec 規定最後一張適用 Plan 要在步驟 6 通過後、開 PR 前歸檔（`openspec archive e-9710-idle-timeout --yes`），而且要有「有效核准涵蓋此步驟」。
- 目前已核准的 Plan（2026-12-11 核准）沒有歸檔步驟，只有「PR 描述只寫 E-9711」與「以 merge commit 合進 `dev`」兩項完成檢查。歸檔會把差異併進 `openspec/specs/session/spec.md`，不在核准範圍內。
- 補寫 Plan 要走「計畫已修改 v2」，再由審計員重新核准、重建憑證，實作者 `verify` 通過後才能做，我不自己改 Plan，也不建立或恢復憑證。

請 Eddie／審計員處理：在 Plan 補上「步驟 6 通過後、開同一 PR 前歸檔，記錄歸檔 commit」的步驟，留言「計畫已修改 v2」並重新核准。核准後我再歸檔、留證據，然後準備 PR（base 為 `dev`，描述只寫 E-9711，用 merge commit 合併）。

勾選：本次沒有勾任何 Plan 或 Spec 項目。Spec 的驗收條件「閒置登出」是否已勾，以 12-12 15:30 那則留言為準，這次沒有重勾。
