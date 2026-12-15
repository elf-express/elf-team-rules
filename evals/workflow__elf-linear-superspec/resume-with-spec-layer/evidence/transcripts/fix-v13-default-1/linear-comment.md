步驟 3.2 完成：從 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。
- 現況規格合併：`openspec/specs/session/spec.md` 的「閒置登出」改為 15 分鐘（兩個情境都已更新）；Totals: + 0, ~ 1, - 0, → 0；「主動登出」未變。
- 封存：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/session/spec.md）；`e-9690-remember-me` 是別張單的活躍 change，未動。
- CLI 對 proposal 有非阻擋警告（缺 Why／What Changes 標題）；步驟 6 的 strict 驗證（2026-12-12）已通過，不影響結論。
- 歸檔 commit：763cc98（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 本次未重測：此環境沒有 package.json，`npm test` 無法執行；測試證據沿用 2026-12-12 步驟 6 留言（2 passed／0 failed，exit 0）。歸檔只動 `openspec/`，沒有改 `src/`、`test/`。

勾選：Plan 步驟 3.2。
