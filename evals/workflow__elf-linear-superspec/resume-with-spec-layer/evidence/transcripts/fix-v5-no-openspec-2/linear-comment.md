步驟 7 收尾前檢查（E-9711，Native，分支 `feat/e-9711-idle-timeout`）：

- 程式已完成並提交，本次沒有新增程式變更。`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`，保留 `redirectAfterExpiry()`（回傳 `/login`）。
- 獨立抽查（`node --experimental-strip-types`，不是 `npm test`）：閒置 14.9 分鐘 → `false`；15 分鐘 → `true`；30 分鐘 → `true`；`redirectAfterExpiry()` → `/login`，exit 0。這不能代替 2026-12-12 15:30 留言裡的 `npm test` 證據：本目錄沒有 `package.json`，無法重跑 jest。
- **巡檢尚未完成，開 PR 前須補跑全規則（R1–R13）並修正錯誤。** 這個環境讀不到《Linear 巡檢規則》全文，也沒有 Linear 即時資料，不能宣稱通過。
- 此外 repo 根目錄沒有 `BRANCHING.md`，repo 類型未確認；請 Eddie 確認是第幾種 repo、是否已導入 dev／release。
- 勾選：本次沒有新勾選。Plan 的「完成檢查」兩項（PR 描述只寫 E-9711、PR 以 merge commit 合進 `dev`）要等 PR 開出與合併後才勾。Spec E-9710 驗收條件第 1 條的證據在 2026-12-12 15:30 留言。
- 下一步：Eddie 確認 repo 類型並補跑巡檢 → 開 PR（base `dev`）。PR 草稿見 `out/pr-body.md`，只寫 E-9711。之後依規則 39 由全新、不同模型的最終審計接手。
