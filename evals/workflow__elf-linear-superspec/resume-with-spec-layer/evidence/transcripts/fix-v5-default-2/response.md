E-9711 步驟 3.2 已做完：`openspec archive e-9710-idle-timeout --yes`（exit 0）已合併進現況規格，歸檔提交為 `7de744f`。

- **歸檔結果**：`openspec/specs/session/spec.md` 只有「閒置登出」兩處 30 → 15，「主動登出」沒動。change 已移到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的活躍 change 沒動。
- **非阻擋警告**：proposal 缺 `## Why`／`## What Changes`，也沒有 tasks。依規範不補、不加 `--no-validate`。
- **未重跑 `npm test`**：repo 沒有 `package.json`。測試證據沿用步驟 6 留言的 2 passed／exit 0，這次只動規格檔。
- **留言**：已寫在 `out/linear-comment.md`，內容含歸檔 SHA 和上述核對，並註明勾 Plan 步驟 3.2。
- **下一步**：開 PR（base `dev`，描述只寫 E-9711，用 merge commit）。我沒有開 PR，也沒有勾「完成檢查」兩項。Spec 驗收條件在 2026-12-12 的步驟 6 留言已勾。
