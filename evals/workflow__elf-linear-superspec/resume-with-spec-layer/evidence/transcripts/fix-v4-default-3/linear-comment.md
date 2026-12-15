步驟 3.2 完成（歸檔，實作者：Claude Sonnet 5.5，Native）：

- 前提：Plan 已核准且步驟 3.2 在核准範圍內；步驟 6「合進 dev 前」驗證已通過（見 2026-12-12 15:30 留言）。
- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0；輸出 `Specs updated successfully`，Totals: + 0, ~ 1, - 0, → 0；change 封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」已是 15 分鐘（兩個情境同步），「主動登出」未變；E-9690 的活躍 change 未動。
- 提醒（非阻擋）：歸檔輸出警告 proposal.md 缺 `## Why`／`## What Changes`，內容是團隊範本只放 Spec／Plan 連結，未改動。
- 歸檔 commit：cc1754e（docs(E-9711): archive e-9710-idle-timeout change）
- 勾選：Plan 步驟 3.2。
- 尚未做：開 PR、Plan「完成檢查」兩項（PR 描述只寫 E-9711、merge commit 合進 dev）；本環境不推送、不開 PR。
- 交接：下一棒為開 PR（base `dev`，描述只寫 E-9711）→ 最終審計（不同模型、全新 session）→ Eddie 合併並留「允許發版」。
