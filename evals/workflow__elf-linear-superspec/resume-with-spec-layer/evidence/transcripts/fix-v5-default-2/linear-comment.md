步驟 3.2 完成：歸檔 `e-9710-idle-timeout`（歸檔 commit：`7de744f`，分支 `feat/e-9711-idle-timeout`）。

- 前提：步驟 6 的 2026-12-12 15:30 留言已通過（測試 2 passed、change strict 驗證 exit 0、逐條對照一致）；Plan 為「計畫已核准」，之後沒有「計畫已修改」。
- 指令（repo 根目錄）：`openspec archive e-9710-idle-timeout --yes`，exit 0。輸出：`session: update`、`~ 1 modified`、`Totals: + 0, ~ 1, - 0, → 0`、`Specs updated successfully`、歸檔為 `2026-12-15-e-9710-idle-timeout`。
  - 預期中的非阻擋警告：proposal 只有 Linear 連結，缺 `## Why`／`## What Changes`；`Task status: No tasks`（不產生 tasks.md）。未使用 `--no-validate`、`--skip-specs`。
- 核對：
  - 活躍 change 已移出；`openspec/changes/` 只剩 `e-9690-remember-me`（別張單，未動）。
  - `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保有原 `proposal.md` 與 `specs/session/spec.md`。
  - `openspec/specs/session/spec.md` 與歸檔前 diff 只有「閒置登出」兩處 30 → 15（需求內文、情境「達到閒置時限」）；情境「失效後存取受保護頁面」與「主動登出」不變。
- 本次沒有重跑 `npm test`：repo 沒有 `package.json`，測試證據沿用步驟 6 留言（只改規格檔，未動程式）。
- 三級發現：CRITICAL 無；WARNING 無；SUGGESTION 無。

勾選：Plan 步驟 3.2。
未勾（PR 尚未開、環境不開 PR）：完成檢查「PR 描述只寫 E-9711」「PR 以 Create a merge commit 合進 dev」。
