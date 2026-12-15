步驟 3.2 完成（已勾 Plan 步驟 3.2）：開 PR 前從 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：valid true、0 issues、exit 0。
- `openspec/specs/session/spec.md`：「閒置登出」30 → 15 分鐘（需求與情境各一處），「主動登出」未變；Totals + 0／~ 1／- 0／→ 0。
- 封存：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/session/spec.md）；E-9690 的活躍 change 未動。
- 歸檔 commit：`4e861e8`。
- 備註：archive 對 proposal.md 提示缺 Why／What Changes 章節（non-blocking，strict 驗證通過）；本環境無 package.json，未重跑 `npm test`，測試證據沿用 2026-12-12 15:30 的留言。
