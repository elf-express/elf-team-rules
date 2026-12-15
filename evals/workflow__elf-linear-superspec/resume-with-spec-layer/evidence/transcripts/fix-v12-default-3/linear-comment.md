步驟 3.2 完成（歸檔）：
- 執行前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，exit 0，1 passed／0 failed。
- `openspec archive e-9710-idle-timeout --yes` exit 0，現況規格 session：~1 modified（閒置登出 30→15 分鐘），「主動登出」維持不變；change 已封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。E-9690 的活躍 change 未動。
- 歸檔 commit：1a8a231（`chore(E-9711): archive e-9710-idle-timeout spec change`）。
- 備註：archive 對 proposal.md 提示缺 Why／What Changes（非阻擋警告）；change 已核准、不在此加決定。
- 已勾：Plan 步驟 3.2。
