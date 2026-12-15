步驟 3.2 完成（勾 Plan「驗證與歸檔」步驟 3.2）：開 PR 前歸檔。

- 歸檔前再跑：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid、0 issues、exit 0。本環境沒有 `package.json`，未重跑 `npm test`；測試證據沿用 2026-12-12 15:30 的步驟 6 留言（2 passed／0 failed）。
- `openspec archive e-9710-idle-timeout --yes` → exit 0，`session: ~1 modified`（+0 ~1 -0 →0），封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。
- 核對 `openspec/specs/session/spec.md`：「閒置登出」已是 15 分鐘（兩個情境都已更新），「主動登出」未變；`openspec/changes/e-9690-remember-me` 未動。
- 歸檔 commit：`ca52dc6`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 備註：歸檔輸出有非阻擋警告，proposal.md 缺 `## Why`／`## What Changes` 標題。不影響 strict 驗證與合併結果。

尚未完成：開 PR（描述只寫 E-9711）與「Create a merge commit」合進 `dev`。
