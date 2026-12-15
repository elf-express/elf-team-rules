E-9721 的程式、測試、審查與步驟 6 驗證留言都已完成，我這次只做步驟 7 的收尾交接。

- 這個目錄沒有 `package.json`，`npm test` 跑不了。我改用 node 直接呼叫 `src/session.ts`：15 分鐘過期、14 分鐘不過期、導向 `/login`。這只是補充檢查，不取代 11-22 留言裡 `npm test` 2 passed 的紀錄。
- 規格層判定：Spec 沒有「影響的規格」，Plan 也沒有規格差異 Task，所以是舊單，照原流程，我沒有寫 `openspec/`。
- `openspec/specs/session/spec.md` 的閒置登出仍寫 30 分鐘，與本單的 15 分鐘不一致。我已在留言標註，要不要另開單同步請你決定。
- 已寫出 `out/linear-comment.md`（含收尾交接和 PR 描述草稿，只寫 E-9721）。
- 下一步：請你開 PR（base `dev`），由 Eddie 以 merge commit 合併。核准憑證 `verify` 我沒有檢查。Plan 最後兩個 checkbox 等 PR 合併後再勾。
