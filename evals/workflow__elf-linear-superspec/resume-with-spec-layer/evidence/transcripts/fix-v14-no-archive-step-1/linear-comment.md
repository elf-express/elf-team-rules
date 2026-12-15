步驟 7 收尾前檢查（E-9711）：

- 發現缺口：Spec E-9710 有「影響的規格」，適用規格層。Plan 有「寫規格差異」Task（Task 2），但沒有歸檔步驟，已核准的 Plan 沒涵蓋歸檔。`openspec/specs/session/spec.md` 仍是 30 分鐘，change `e-9710-idle-timeout` 尚未歸檔。依規定，歸檔前先停下，不自行歸檔，也不開 PR。
- 本次重測：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，valid、0 issues、1/1 通過。測試本次未重跑（目錄沒有 `package.json`／`node_modules`），測試結果沿用 2026-12-12 15:30 的驗證留言。
- 巡檢：未完成。取不到 R1–R13／W1–W6 規則原文，開 PR 前須補跑全規則並修正錯誤。
- 未確認：Spec「閒置登出」驗收條件在本次讀到的快照中仍是 `[ ]`；`git log` 只有 `fixture: baseline`，看不到留言所稱的 Task commits。
- 請求：請 Eddie／審計員決定是否讓 Plan 補「歸檔」步驟。同意時走「計畫已修改 v2（補歸檔步驟）」→ `revoke` → 重新送審 → 審計員核准 v2 並 `create` → 實作者 `verify` 通過後，才在開 PR 前歸檔並重跑 strict 驗證。

收尾資訊（供清理實作者）：worktree `<RUN>/work`，分支 `feat/e-9711-idle-timeout`，最後提交 `e0db33f`。實作者不刪 worktree 與分支。
