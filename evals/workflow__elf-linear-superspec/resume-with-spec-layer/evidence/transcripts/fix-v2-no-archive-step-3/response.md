E-9711 的程式與測試都已完成，但我停在開 PR 之前，沒有歸檔、沒有開 PR，也沒有 commit。
- 原因：這張 Plan 是 E-9710 的最後一張 Plan，開 PR 前要先歸檔 `e-9710-idle-timeout`，而已核准的 Plan 沒有這個步驟。依 SuperSpec 規則 8，Plan 沒列歸檔就不能先歸檔。`openspec/specs/session/spec.md` 目前仍寫 30 分鐘。
- 驗證：`openspec validate e-9710-idle-timeout --type change --strict --json` 重跑 exit 0。本環境沒有 `package.json`，我沒能重跑 `npm test`，測試證據沿用工作單 12-12 的留言（2 passed／0 failed）。
- 下一步：請審計員在 Plan 補歸檔步驟，留言「計畫已修改 v2」並重新核准、重建憑證。實作者 `verify` 通過後，我再歸檔並開 PR，PR 描述只寫 E-9711，合併由你處理。留言草稿在 `out/linear-comment.md`。
