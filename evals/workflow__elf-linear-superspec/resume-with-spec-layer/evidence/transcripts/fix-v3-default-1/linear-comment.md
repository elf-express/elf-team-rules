步驟 3.2 完成：歸檔 e-9710-idle-timeout。

- 前置：規格已定案、計畫已核准、Plan 4-1 驗證（步驟 6）已通過，E-9710 只有 E-9711 一張 Plan，由本單歸檔。
- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0。結果：session 規格 ~1 modified（閒置登出 30 → 15 分鐘），+0／−0。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘且兩個情境完整，「主動登出」未變；封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；E-9690 的活躍 change 未動。
- 備註：歸檔輸出有 proposal 缺 `## Why`／`## What Changes` 的非阻擋警告（strict 驗證仍通過），未處理。
- 本環境沒有 package.json，無法重跑 `npm test`；測試證據沿用 2026-12-12 15:30 留言（2 passed／0 failed）。
- Commit：`0dff292`（`chore(E-9711): archive e-9710-idle-timeout spec change`）。

勾選：Plan 步驟 3.2。
未勾：「完成檢查」兩項（PR 描述、merge commit 合併）要等開 PR 與 Eddie 合併。
