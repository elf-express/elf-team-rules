接手檢查（E-9711，實作者 session：Claude Sonnet 5.5，全新 session）：

- 狀態對照：Plan 驗證中、PR 尚未開，位於步驟 7 開 PR 前；Task 1、Task 2、步驟 3.1 已勾，Spec 驗收條件「閒置登出」已有步驟 6 證據，勾該 1 項。
- 本次重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- **卡關：Plan 缺歸檔步驟。** 本 repo 有 `openspec/`，SuperSpec 規定最後一張適用 Plan 要在步驟 6 通過後、開同一 PR 前執行 `openspec archive e-9710-idle-timeout --yes`。目前 `openspec/changes/e-9710-idle-timeout/` 還沒歸檔，`openspec/specs/session/spec.md` 仍寫 30 分鐘。但已核准的 Plan 沒有這個步驟（「驗證」只有 3.1，「完成檢查」只有 PR 兩項），核准不涵蓋歸檔，所以我沒有歸檔，也沒有開 PR。
- 需要審計員／Eddie 決定：Plan 補上歸檔步驟，留言「計畫已修改 v2（補歸檔步驟）」、`revoke` 舊憑證、重新核准並 `create` 後，實作者 `verify` 通過再歸檔、開 PR。或由 Eddie 明確說明本單不歸檔。
- 未動：Plan、Spec、核准憑證與 `linear/` 快照都沒改。
