步驟 3.2 完成：歸檔 `e-9710-idle-timeout`（commit 9f892db，分支 `feat/e-9711-idle-timeout`）。

- 歸檔前：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（valid: true，issues 空）。
- `openspec archive e-9710-idle-timeout --yes` exit 0：`session: update`，`~ 1 modified`（+0 ~1 -0 →0），封存為 `2026-12-15-e-9710-idle-timeout`。
- 核對 `openspec/specs/session/spec.md` 合併結果：diff 只有「閒置登出」需求與「達到閒置時限」情境的 30 → 15；「失效後存取受保護頁面」情境與「主動登出」未動。
- 核對 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`：含 `proposal.md`、`specs/session/spec.md`；`openspec/changes/` 只剩 `archive` 與別張單的 `e-9690-remember-me`（未碰）。
- 發現（不阻擋）：封存時 CLI 警告 proposal.md 缺 `## Why`／`## What Changes`（change strict 驗證仍通過）；`openspec validate --specs --strict` 對 `session` 回報「Purpose 少於 50 字」WARNING，為歸檔前就存在的內容，本單未改。
- 此 session 的 repo 沒有 `package.json`，無法重跑 `npm test`；測試證據沿用 2026-12-12 15:30 的留言（2 passed／0 failed，exit 0）。本次只動 `openspec/`，未改程式與測試。

已勾：Plan 步驟 3.2。未勾：完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`），待開 PR 與合併後處理。
