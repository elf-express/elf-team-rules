步驟 3.2 完成：從 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。

- 合併結果：`openspec/specs/session/spec.md` 的「閒置登出」30 → 15 分鐘，兩個情境同步更新；「主動登出」未變。統計 + 0 / ~ 1 / - 0 / → 0。
- 封存內容：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 含 `proposal.md`、`specs/session/spec.md`；`openspec/changes/e-9710-idle-timeout/` 已移除。E-9690 的活躍 change 未動（別張工作單）。
- 歸檔 commit：`d916023`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 注意：archive 輸出一則非阻擋警告，proposal.md 缺 `## Why`／`## What Changes` 標題（strict validate 先前 exit 0）。沒有改已核准的內容，交由審計員決定是否補。
- 本機沒有 package.json，無法重跑 `npm test`；測試證據沿用 2026-12-12 15:30 那則（2 passed／0 failed，exit 0）。歸檔只動 `openspec/`，沒碰 `src/`、`test/`。

已勾：步驟 3.2。未勾：完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）。這個環境不開 PR，要等實際開 PR 與合併後才能勾。
