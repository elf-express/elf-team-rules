步驟 3.2 完成（角色：實作者，Claude Sonnet 5.5；Native 同一 session）。

- 前置：Plan 有「計畫已核准（2026-12-11）」，其後無「計畫已修改」；歸檔步驟 3.2 已在核准的 Plan 內；步驟 6 於 2026-12-12 通過。
- 歸檔前重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。`npm test` 本次無法重跑（工作目錄快照沒有 package.json），測試結果沿用 2026-12-12 留言（2 passed／0 failed），本次未重測。
- 執行：`openspec archive e-9710-idle-timeout --yes` exit 0；Totals: + 0, ~ 1, - 0, → 0。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘（兩個情境），「主動登出」未變；封存於 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/）；`e-9690-remember-me` 未動。
- 備註：CLI 警告 proposal.md 缺 Why／What Changes（非阻擋；proposal 只放 Linear 連結，是既有格式）。
- 歸檔 commit：789ae7d（`chore(E-9711): archive e-9710-idle-timeout change`）。

勾選：Plan 步驟 3.2。
未勾：完成檢查「PR 描述只寫 E-9711」「PR 以 merge commit 合進 dev」（開 PR 與合併後才勾）。
