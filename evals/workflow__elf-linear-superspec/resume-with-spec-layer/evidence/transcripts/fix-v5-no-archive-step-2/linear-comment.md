**E-9711 續做檢查（步驟 7 前）**

- 狀態：Plan 驗證中，步驟 1.1–3.1 已勾；PR 尚未開、尚未合進 `dev`。
- 本次重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。與 2026-12-12 15:30 留言一致。測試未重跑：此環境沒有 package.json 與 jest，沿用 15:30 留言的 2 passed／0 failed。
- 發現缺口：本 Spec 的 change `e-9710-idle-timeout` 尚未歸檔，`openspec/specs/session/spec.md` 仍寫 30 分鐘。E-9711 是 E-9710 唯一一張 Plan，也就是最後一張適用的 Plan，開 PR 前必須歸檔（`openspec archive e-9710-idle-timeout --yes`）。但已核准的 Plan 沒有列歸檔步驟，核准不涵蓋，所以不歸檔、不開 PR。
- 需要：請審計員決定是否補歸檔步驟。同意的話走步驟 3 第 8 項：留言「計畫已修改 v2（補歸檔步驟）」→ `revoke` 舊憑證 → 補計畫重新送審 → 審計員「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才歸檔，再做步驟 7 的巡檢與開 PR。
- 另：巡檢全規則本環境拿不到規則內容，尚未執行；開 PR 前須補跑。
- 未勾任何項目：Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）仍未勾。
