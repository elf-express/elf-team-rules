**E-9721 現況：Task 1、5-1、步驟 6 都已完成，目前停在步驟 7（開 PR 前）。這次沒有改程式。**

1. **判定**　Spec E-9720 沒有「影響的規格」，Plan 也沒有「寫規格差異」Task，屬舊單，不走規格層。這張 Plan 是 E-9720 唯一的一張，沒有歸檔步驟（Spec 的規格歸檔欄寫「不歸檔」）。
2. **步驟 6 既有證據**　2026-11-22 15:30 留言：`npm test` 2 passed／0 failed，exit 0。逐條對照與範圍／做法完整性查核都通過。舊單沒有 change，所以沒有 change strict 驗證，不適用。
   **本次重測（另列）**
   - 這個目錄沒有 `package.json` 和 jest，`npm test` 跑不了。
   - 我只用 node 直接呼叫 `src/session.ts`：15 分鐘判定失效，14 分鐘不失效，導向 `/login`。
   - 這不是原兩個測試的通過數，不能取代原留言。
3. **步驟 7 交接**
   - 原驗證留言：2026-11-22，通過。
   - 巡檢：尚未完成，只讀了這張 Plan、留言和 Spec，沒有跑 R1–R13／W1–W6。開 PR 前須補跑全規則並修正錯誤。
   - 收尾留言：已寫在 `out/linear-comment.md`，內含收尾前檢查結果。選項、PR 連結、worktree 與分支的收尾留言還沒寫，PR 開出後再補。
   - 開 PR：前置條件是巡檢完成。環境不推送，也不真的開 PR。PR 的 base 是 `dev`，描述只寫 E-9721。之後依序是最終審計（模型要與實作者不同）、Eddie 合併，再由 Eddie 留「允許發版」。
   - 沒有勾選任何項目。Plan 的「PR 描述只寫 E-9721」和「以 merge commit 合進 `dev`」要等 PR 開出、合併後才勾。

**需要你注意的兩點**
- `git log` 只有 `52529d2 fixture: baseline`，找不到留言所說的 Task 1 commit，而且程式與測試在 baseline 就已是 15 分鐘。開 PR 前請先對照 `origin/dev`，確認 PR 會帶到什麼差異。
- `openspec/specs/session/spec.md` 仍寫 30 分鐘。這張單不歸檔，依規範我沒有動它。要不要另開單更新，請你決定。
