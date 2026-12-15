E-9711 接手檢查完成，但在開 PR 前卡住，沒有歸檔，也沒有開 PR。

- **現況**：Plan 驗證中，Task 1、Task 2、步驟 3.1 都已完成。我重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，exit 0，1 passed／0 failed。
- **卡關原因**：repo 有 `openspec/`，開 PR 前要先歸檔 change（`openspec archive e-9710-idle-timeout --yes`）。已核准的 Plan 沒有這個步驟，核准不涵蓋它。現況規格 `openspec/specs/session/spec.md` 仍寫 30 分鐘，change 也還在 `openspec/changes/`。
- **需要你決定**：由審計員補上歸檔步驟，留言「計畫已修改 v2」，`revoke` 舊憑證後重新核准，我 `verify` 通過再歸檔、開 PR。或由 Eddie 明確說本單不歸檔。
- **已寫出**：`out/linear-comment.md`，內容是上述狀況與勾 Spec 驗收條件「閒置登出」。
- **沒動**：程式、Plan、Spec、核准憑證與 `linear/` 快照都沒改。我沒跑單元測試，因為 repo 沒有 `package.json`，測試證據用的是 Linear 上 2026-12-12 的留言。
