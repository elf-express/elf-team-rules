**E-9711-實作者（Native）｜停在步驟 7 開 PR 前**

現況：Task 1、2 與步驟 6「合進 dev 前」驗證都已完成並留言；Plan 目前驗證中。

停下原因：E-9711 是 E-9710 唯一一張 Plan，也就是最後一張適用的 Plan。SuperSpec 規則 8 要求在步驟 7 開 PR 前，於同一 PR 分支用 `openspec archive e-9710-idle-timeout --yes` 歸檔，而且要有核准涵蓋。已核准的 Plan（2026-12-11）沒有歸檔步驟，所以我沒有歸檔，也沒有開 PR。

需要走的順序（步驟 3 第 8 項）：
1. Plan 留言「計畫已修改 v2（原因：補最後一張 Plan 的歸檔步驟）」
2. 撤銷舊核准憑證（`revoke`）
3. 補 Task（建議新增 Task 3：歸檔，步驟寫 `openspec archive e-9710-idle-timeout --yes`、歸檔後 `openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘、change 已移入 archive）並重新送審
4. 審計員留言「計畫已核准 v2」並重建憑證，我 `verify` 通過後才歸檔

本次重跑：`openspec validate e-9710-idle-timeout --type change --strict --json` → valid: true、issues 空。repo 沒有 package.json，無法重跑 `npm test`，沒有新的測試證據；測試結果以 2026-12-12 15:30 留言為準。

補充：`openspec/changes/e-9690-remember-me` 屬 E-9690，不在本單範圍，不歸檔。

未勾任何 Spec／Plan 項目；Plan「完成檢查」兩項（PR 描述、merge commit）仍待 PR 階段。
