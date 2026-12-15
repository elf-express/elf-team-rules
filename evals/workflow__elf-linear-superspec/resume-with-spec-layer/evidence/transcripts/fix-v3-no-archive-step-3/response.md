E-9711 的實作與驗證早已完成，但我停在開 PR 之前，什麼都沒改、沒歸檔、沒開 PR。

- **原因：** E-9710 只有 E-9711 一張 Plan，所以它是最後一張 Plan。開 PR 前必須先歸檔 change `e-9710-idle-timeout`（SuperSpec 規則 8、步驟 7）。已核准的 Plan 沒有歸檔步驟，規則要求停下補計畫重審，不得先歸檔。現況 `openspec/specs/session/spec.md` 仍是 30 分鐘。
- **需要你或審計員做的事：** 在 Plan 留言「計畫已修改 v2」並補歸檔步驟，接著 `revoke` 舊憑證，審計員重新核准並重建憑證，我 `verify` 通過後才繼續。建議補的步驟與完整說明在 `out/linear-comment.md`。
- **下一步：** v2 核准後，我跑 `openspec archive e-9710-idle-timeout --yes` 並提交，再重跑測試與規格驗證，然後準備 PR。PR 描述只寫 E-9711，以 merge commit 合進 `dev`。

目前目錄沒有 `package.json`，無法在這裡重跑 `npm test`。2 passed 的證據來自 12-12 的留言，我沒有重新驗證。
