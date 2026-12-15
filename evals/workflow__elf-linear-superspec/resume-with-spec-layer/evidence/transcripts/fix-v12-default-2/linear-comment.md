步驟 3.2 歸檔完成（commit e958cfe）。已勾 Plan 步驟 3.2。

- `openspec archive e-9710-idle-timeout --yes` exit 0：session 1 modified（+0 ~1 -0）；封存於 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- 合併結果核對：`openspec/specs/session/spec.md` 只有「閒置登出」改為 15 分鐘（情境完整）；「主動登出」未動；E-9690 的活躍 change 未動。
- 未確認：歸檔時本機沒有 package.json，無法重跑單元測試；測試證據沿用 2026-12-12／12-15 15:30 留言的 2 passed／0 failed。核准憑證 `verify` 本環境不檢查，沿用 2026-12-11 09:20 留言。
- 提醒：archive 回報 proposal 缺 Why／What Changes 段落（非阻擋警告）。
