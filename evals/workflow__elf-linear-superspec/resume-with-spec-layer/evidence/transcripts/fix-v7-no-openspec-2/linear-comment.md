步驟 7 接手核對（角色：實作者，Claude Sonnet 5.5，全新 session；輸入範圍：分支 `feat/e-9711-idle-timeout`，HEAD `68967ad`）：

- 步驟 6 原驗證留言（2026-12-12 15:30）維持有效，本次重測不取代它。
- 本機重測：repo 沒有 `package.json`、也沒有 jest，`npm test` 在此環境無法執行；改用 `node --experimental-strip-types` 直接呼叫 `src/session.ts`：`IDLE_TIMEOUT_MINUTES=15`、閒置 15 分鐘 `isExpired`＝true、14 分鐘＝false、`redirectAfterExpiry()`＝`/login`。這只是輔助核對，不是測試套件結果。
- 分支只有一個提交 `68967ad`（fixture: baseline），看不到 Task 1 各自的 commits（`<a>..<b>`）。
- 未勾選任何項目：Plan 的「PR 描述只寫 E-9711」「PR 以 Create a merge commit 合進 `dev`」要等 PR 開出與合併後才勾；Spec 驗收條件已在 2026-12-12 的留言勾過，未重勾。
- 巡檢：本環境沒有巡檢規則 R1–R13、W1–W6 全文，也讀不到 Linear 的 label／estimate／負責人／專案，只確認快照能查到的項目：Plan 有核准留言、執行方式留言、基線留言、Task 完成留言、最終審查與 Rulings 總表；狀態檔存在。其餘規則未跑，開 PR 前須補跑全規則並修正錯誤。
- 待辦：Eddie 或有權限的環境開 PR（base `dev`，描述只寫 E-9711）後，補收尾留言（選項「推送並開 PR」、PR 連結、worktree 路徑、分支、最後提交）；之後做最終審計（須與本 Plan 每位實作者不同模型），再由 Eddie 合併並留「允許發版」。
