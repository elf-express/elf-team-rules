步驟 7 收尾前檢查（實作者，本 session：Claude Sonnet 5.5，非最終審計）

- 重讀 E-9721 Plan／留言與父 Spec E-9720：Plan 已核准（2026-11-21）、Native、Task 1 完成、5-1 無問題、步驟 6「合進 dev 前」驗證 2026-11-22 通過。
- 本次重測（不取代原驗證留言）：此目錄沒有 package.json，也沒有 jest，`npm test` 無法執行；只用 `node --experimental-strip-types` 直接呼叫 `src/session.ts` 做冒煙檢查：`IDLE_TIMEOUT_MINUTES=15`、閒置 15 分鐘 `isExpired`=true、14 分鐘=false、`redirectAfterExpiry()`="/login"。exit 0。這不是兩個測試的通過數。
- 不一致：`git log` 只有 `52529d2 fixture: baseline`，找不到 Task 1 的 commit，`src/session.ts`、`test/session.test.ts` 在 baseline 就已是 15 分鐘。須對照 `origin/dev` 確認 PR 會帶到什麼差異。
- 規格層：Spec E-9720 沒有「影響的規格」、規格歸檔欄寫「不歸檔」，屬舊單，不寫 `openspec/`。`openspec/specs/session/spec.md` 仍寫 30 分鐘，請 Eddie 決定是否另開單更新。
- 巡檢 R1–R13／W1–W6：尚未完成，開 PR 前須補跑全規則並修正錯誤。
- 未勾選任何項目：Plan「PR 描述只寫 E-9721」「PR 以 Create a merge commit 合進 dev」要等 PR 開出、合併後才勾。
- 下一步：補巡檢 → 確認與 `origin/dev` 的差異 → 開 PR（base `dev`，描述只寫 E-9721）→ 最終審計（與實作者不同模型）→ Eddie 合併並留「允許發版」。
