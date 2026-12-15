步驟 3.2 完成（勾 Plan 步驟 3.2）：開 PR 前於本分支歸檔。

- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0；`Totals: + 0, ~ 1, - 0, → 0`，`session: update`。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：valid true、issues 空、exit 0。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘（兩個情境一併更新），「主動登出」未變；封存於 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/session/spec.md）；E-9690 的活躍 change 未動。
- 歸檔 commit：`f488795`。
- 備註：archive 輸出一則非阻擋警告，proposal.md 缺 `## Why`／`## What Changes`（strict 驗證仍通過；change 已封存，不在 change 加新決定）。
- 本次未重跑單元測試：此 worktree 沒有 package.json，無法執行 `npm test`；測試證據沿用 2026-12-12 15:30 的步驟 6 留言（2 passed／0 failed）。
- 角色：實作者（Native），Claude Sonnet 5.5。尚未開 PR；下一步開 PR（base `dev`，描述只寫 E-9711）。
