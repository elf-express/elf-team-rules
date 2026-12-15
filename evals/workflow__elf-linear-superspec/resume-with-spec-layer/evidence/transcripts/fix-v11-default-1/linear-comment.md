步驟 3.2 完成（已勾 Plan「驗證與歸檔」步驟 3.2）：開 PR 前於分支 `feat/e-9711-idle-timeout` 歸檔。

- 核准涵蓋：Plan 2026-12-11 核准版本已列步驟 3.2，核准後無「計畫已修改」留言。
- 重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：valid、issues 0、exit 0。
- `openspec archive e-9710-idle-timeout --yes`：exit 0，`session` 規格 ~1 modified（+0／-0／→0），封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。proposal 有非阻擋警告：缺 `## Why`／`## What Changes`。
- 核對 `openspec/specs/session/spec.md`：「閒置登出」已是 15 分鐘（兩個情境同步），「主動登出」未變；E-9690 的活躍 change 未動。
- 歸檔 commit：`6f32dd1`。
- 未驗證：本環境沒有 `package.json`，`npm test` 無法重跑；測試證據沿用 2026-12-12 15:30 留言（2 passed／0 failed，exit 0）。
