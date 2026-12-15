步驟 3.2 完成：於 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`（exit 0）。
- `openspec/specs/session/spec.md`：「閒置登出」modified 1 項（30 → 15 分鐘），「主動登出」未變；Totals + 0, ~ 1, - 0, → 0。
- 封存至 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`；e-9690-remember-me 屬別張單，未動。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1/1 passed）。本機無 package.json，`npm test` 未重跑，沿用 2026-12-12 15:30 留言的 2 passed／0 failed。
- 歸檔 commit：014260b
- 備註：archive 提示 proposal.md 缺 Why／What Changes（non-blocking 警告），已核准的 change 不補。
勾選：Plan 步驟 3.2。完成檢查的 PR 兩項待開 PR／合併後再勾。
