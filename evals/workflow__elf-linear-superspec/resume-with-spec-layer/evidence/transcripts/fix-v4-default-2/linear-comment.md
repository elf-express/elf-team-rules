步驟 3.2 完成（E-9711）：開 PR 前歸檔 `e-9710-idle-timeout`。

- 前置：步驟 6「合進 dev 前」證據已留言（2026-12-12 15:30）、核准涵蓋步驟 3.2；歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json` → valid:true、issues 0、exit 0。
- 指令（repo 根目錄）：`openspec archive e-9710-idle-timeout --yes` → exit 0。輸出：proposal 缺 `## Why`／`## What Changes` 為非阻擋警告、`Task status: No tasks`（預期，未補 proposal 說明、未用 `--no-validate`／`--skip-specs`）；`session: update`，Totals `+0 ~1 -0 →0`；封存為 `2026-12-15-e-9710-idle-timeout`。
- 核對：活躍 change 只剩 `e-9690-remember-me`（別張單，未動）；`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留原 proposal 與 delta；`openspec/specs/session/spec.md` 的「閒置登出」已是 15 分鐘（兩個情境完整），「主動登出」未變。
- 歸檔 commit：54f652d（chore(E-9711): archive e-9710-idle-timeout change）。
- 勾選：Plan 步驟 3.2。
- 未做：`npm test` 在本環境無 package.json 無法重跑，測試證據沿用 2026-12-12 15:30 留言（2 passed／0 failed）。
- 下一步：Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）待開 PR 與 Eddie 合併；本環境不推送、不開 PR。
