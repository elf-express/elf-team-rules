步驟 3.2 完成：已執行 `openspec archive e-9710-idle-timeout --yes`（exit 0），歸檔 commit `8068b10`。
- `openspec/specs/session/spec.md`：只有「閒置登出」改為 15 分鐘（兩個情境），「主動登出」未變。
- 封存於 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；`e-9690-remember-me` 未動。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1/1 passed）。
- 本次環境沒有 package.json，`npm test` 無法重跑；測試證據仍以 2026-12-12 15:30 步驟 6 留言為準。
- 提示：歸檔輸出有 proposal.md 缺 Why／What Changes 的 non-blocking 警告，未處理。
已勾：Plan 步驟 3.2。
