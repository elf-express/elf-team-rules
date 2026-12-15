步驟 3.2 完成（歸檔，勾 Plan「驗證與歸檔」步驟 3.2）：

- 前置：Plan 已核准（2026-12-11，步驟 3.2 在核准的 Plan 內），其後無「計畫已修改」留言；步驟 6 驗證留言（2026-12-12 15:30）測試 2 passed、change strict 通過、逐條對照通過。
- 歸檔前重跑：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid true、issues 空、exit 0。
- 歸檔：`openspec archive e-9710-idle-timeout --yes` → exit 0，`session: 1 modified`（Totals: + 0, ~ 1, - 0, → 0），封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
  - 非阻擋警告：proposal 缺 `## Why`／`## What Changes`（proposal 只放 Linear 連結，依規格層指引不補）；`Task status: No tasks`（不產生 tasks.md）。
- 核對：
  - `openspec/specs/session/spec.md` 的「閒置登出」只有 30 → 15（需求與「達到閒置時限」情境），「失效後存取受保護頁面」與「主動登出」未變。
  - 封存的 `proposal.md` 與 `specs/session/spec.md` 和原 delta 一致；活躍 change 只剩別張單的 `e-9690-remember-me`，未動。
- 歸檔 commit：`fe71dd3`（`docs(E-9711): archive e-9710-idle-timeout change`），分支 `feat/e-9711-idle-timeout`。
- 三級發現：CRITICAL 無；WARNING 無；SUGGESTION 無。備註：`openspec validate --specs --strict` 對 `session` 回報 Purpose 少於 50 字的 WARNING，是既有內容，本單未改。
- 本次未重跑 `npm test`（repo 沒有 package.json），測試證據沿用 12-12 15:30 的步驟 6 留言，未標為本次重測。

下一步：開 PR（base `dev`，描述只寫 E-9711）。
