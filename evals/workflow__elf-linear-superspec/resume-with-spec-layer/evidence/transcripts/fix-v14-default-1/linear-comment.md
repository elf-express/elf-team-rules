步驟 3.2 完成（已勾 Plan「驗證與歸檔」步驟 3.2）：開 PR 前於分支 `feat/e-9711-idle-timeout` 執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。

- 合併結果：`openspec/specs/session/spec.md` 的「閒置登出」30 → 15 分鐘（需求與兩個情境），「主動登出」不變；Totals: + 0, ~ 1, - 0, → 0。
- 封存：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/session/spec.md）；`openspec/changes/e-9690-remember-me` 屬別張單，未動。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1/1 passed）。
- 提示：archive 對 proposal.md 出「缺 Why／What Changes」非阻擋警告（strict 驗證未報）；內容已定案並封存，未改。
- 歸檔 commit：`d89cc0b`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 未重測：本次環境快照沒有 `package.json`，`npm test` 無法執行；測試證據沿用 2026-12-12 15:30 留言（2 passed／0 failed，exit 0）。歸檔只動 `openspec/`，未改程式。

完成檢查「PR 描述只寫 E-9711」「以 Create a merge commit 合進 dev」尚未勾，待開 PR 與合併。
