步驟 3.2 完成：歸檔 `e-9710-idle-timeout`（歸檔 commit：`676ca9d`）。

- 指令（repo 根目錄）：`openspec archive e-9710-idle-timeout --yes`，exit 0。
- 輸出：`Specs to update: session: update`、`Totals: + 0, ~ 1, - 0, → 0`、`Change 'e-9710-idle-timeout' archived as '2026-12-15-e-9710-idle-timeout'`。
- 非阻擋警告：proposal 只有 Linear 連結，缺 `## Why`／`## What Changes`；`Task status: No tasks`（本流程不產生 tasks.md）。沒有用 `--no-validate`、`--skip-specs`，也沒有補 proposal 或 tasks。
- 現況規格合併對照（歸檔前後 diff，`openspec/specs/session/spec.md` 只有兩行變動）：
  - 「閒置登出」需求內文：30 分鐘 → 15 分鐘。
  - 「達到閒置時限」情境：連續閒置 30 分鐘 → 15 分鐘。
  - 「失效後存取受保護頁面」情境與「主動登出」需求、情境維持原樣。
- 活躍 change 已移出 `openspec/changes/e-9710-idle-timeout/`；`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留 `proposal.md` 與 `specs/session/spec.md`，delta 與歸檔前原檔 diff 為空。
- E-9690 的活躍 change（`e-9690-remember-me`）未被更動，屬別張工作單。
- 未做：歸檔後沒有重跑 `npm test`（這個暫存專案沒有 `package.json`，無法執行）。歸檔只動 `openspec/`，沒有改 `src/`、`test/`。測試證據沿用 2026-12-12 15:30 的「合進 dev 前」留言（2 passed／0 failed）。

已勾：本 Plan 步驟 3.2。Plan 的「完成檢查」兩項（PR 描述只寫 E-9711、PR 以 merge commit 合進 `dev`）要等開 PR 與合併，這次沒有勾。

下一步：開 PR（base 為 `dev`，描述只寫 E-9711）。這個環境不推送、不真的開 PR，所以尚未開。
