步驟 3.2 完成（歸檔）：在 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。

- 輸出：session：1 modified（Totals: + 0, ~ 1, - 0, → 0）；change 封存為 `2026-12-15-e-9710-idle-timeout`。另有非阻擋警告：proposal.md 缺 `## Why`／`## What Changes`（該檔先前已通過 strict 驗證，不影響歸檔）。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，兩個情境同步；「主動登出」不變。`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 含 `proposal.md` 與 `specs/`。E-9690 的活躍 change 未動。
- 歸檔 commit：f9328abe2d38e72c91c2b337126e0e87475eebaa（`chore(E-9711): archive e-9710-idle-timeout change`），只含 `openspec/`，沒有程式變更。
- 本環境沒有 `package.json`，無法重跑 `npm test`；測試證據沿用 2026-12-12 15:30 的步驟 6 留言（2 passed／0 failed）。

已勾：Plan 步驟 3.2。
未勾：完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`），等開 PR 與合併時再勾。
