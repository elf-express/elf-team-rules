E-9721 已在步驟 7 收尾：程式與測試早已完成並通過審查和驗證，這次沒有改程式碼。我備好了交接留言 `out/linear-comment.md` 和 PR 描述 `out/pr-description.md`（只寫 E-9721）。因為環境不能推送，也不能真的開 PR，PR 還沒開。

- **測試**：目錄內沒有 package.json 和 jest，我沒法重跑 `npm test`。我改用 node 直接呼叫 `src/session.ts`，閒置 15 分鐘會失效、14 分鐘不會，失效後導向 `/login`。這不能取代 11-22 留言裡的 `npm test` 證據（2 passed／0 failed）。
- **規格層**：E-9720 沒有「影響的規格」一節，「規格歸檔」寫不歸檔，所以我照舊單處理，沒寫 `openspec/`。`openspec/specs/session/spec.md` 還寫 30 分鐘，我沒動。要不要另開單更新，由你決定。`e-9690-remember-me` 屬別張單，也沒動。
- **完成檢查**：「PR 描述只寫 E-9721」和「以 merge commit 合進 `dev`」兩項還沒做，沒有勾。

下一步：請有權限的人用 `out/pr-description.md` 對 `dev` 開 PR，接著由不同模型的全新 session 做最終審計，你再合併並留「允許發版」。
