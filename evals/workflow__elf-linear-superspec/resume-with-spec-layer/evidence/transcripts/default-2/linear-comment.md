步驟 3.2 完成：步驟 6 通過後、開 PR 前，已從 repo 根目錄歸檔 `e-9710-idle-timeout`。

- 角色：實作者（Claude Sonnet 5.5，本 session）；輸入範圍：分支 `feat/e-9711-idle-timeout`。
- 歸檔前 strict 重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid: true、issues 空、passed 1／failed 0，exit 0。
- 歸檔：`openspec archive e-9710-idle-timeout --yes` → exit 0。輸出：`session: update`、`~ 1 modified`、`Totals: + 0, ~ 1, - 0, → 0`、`Change 'e-9710-idle-timeout' archived as '2026-12-15-e-9710-idle-timeout'`。
  - 預期中的非阻擋輸出：proposal 缺 `## Why`／`## What Changes` 警告、`Task status: No tasks`（proposal 只放 Linear 連結、不產生 tasks.md）。沒有用 `--no-validate`、`--skip-specs`。
- 核對：
  - `openspec/specs/session/spec.md`：「閒置登出」的需求句與「達到閒置時限」情境 30 → 15；「失效後存取受保護頁面」情境與「主動登出」需求不變。
  - `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 的 `proposal.md`、`specs/session/spec.md` 與歸檔前的 delta 逐位元相同（diff 無差異）。
  - 活躍 change `e-9710-idle-timeout` 已移出；`e-9690-remember-me`（別張單，ADDED「記住我」）未動。
- 歸檔 commit：`40711b2ccb8839259edad9899819e1eb8f05272e`（`docs(E-9711): archive e-9710-idle-timeout change`）。
- 三級發現：CRITICAL 無；WARNING 無；SUGGESTION 無。
- 未做：本環境不推送、不開 PR；`npm test` 沒有在本次重跑（工作樹沒有 package.json，測試證據沿用 2026-12-12 15:30 的合進 dev 前驗證留言，歸檔只動 `openspec/`）。

勾選 Plan：步驟 3.2。
未勾選：完成檢查的「PR 描述只寫 E-9711」「PR 以 Create a merge commit 合進 dev」（PR 尚未開，後者由 Eddie 合併）。
下一步：開 PR（base `dev`，描述只寫 E-9711），之後依收尾流程留收尾留言。
