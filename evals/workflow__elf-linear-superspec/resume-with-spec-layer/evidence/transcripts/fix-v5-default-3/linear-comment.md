步驟 3.2 完成（規格歸檔，開 PR 前）：

- 前置：Plan 已核准（2026-12-11）、Plan 步驟 3.2 在核准範圍內；步驟 6「合進 dev 前」驗證已於 2026-12-12 15:30 留言，change strict 驗證通過、逐條對照通過。
- 歸檔前重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（passed 1／failed 0）。
- 歸檔：`openspec archive e-9710-idle-timeout --yes` exit 0；session 規格 1 modified（閒置登出 30 → 15 分鐘），「主動登出」維持不變；封存於 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的活躍 change 屬別張單，未動。
- 備註（非阻擋）：archive 提示 proposal.md 缺 Why／What Changes 區段；proposal 為固定只含連結的格式，且已核准，未修改。
- commit：`2bc272a`（chore(E-9711): archive e-9710-idle-timeout change）。

勾選：Plan 步驟 3.2。
