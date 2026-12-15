步驟 3.2 完成（歸檔，步驟 6 通過後、開 PR 前）。勾選：Plan 步驟 3.2。

- 前置：Plan 步驟 3.2 在 2026-12-11 核准範圍內；步驟 6「合進 dev 前」驗證留言（2026-12-12 15:30）通過。
- 歸檔前重驗：`bun test` 2 passed／0 failed（專案沒有 package.json，`npm test` 跑不了，改用 bun）；`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1/1 passed）。
- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0；Totals + 0、~ 1、- 0、→ 0。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘（兩個情境都已更新），「主動登出」未變；封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；E-9690 的活躍 change 未動。
- 提醒（非阻擋）：archive 警告 proposal.md 缺 "## Why"／"## What Changes"。proposal 只放 Spec／Plan 連結（已核准的 Task 2 內容），這次沒改它，也沒改 Spec。
- 歸檔 commit：8161d12c04b37d2a80a46dec197a574c409c2a52（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 未完成：步驟 7 巡檢全規則尚未跑（沒有 Linear 巡檢規則資料）；Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 dev）要等開 PR 與合併。
