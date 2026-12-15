E-9721 目前在步驟 7（收尾），程式與測試都已完成，沒有再改任何檔案。我把收尾留言寫進 `out/linear-comment.md`，PR 還沒開。

- **判定**：Spec E-9720 沒有「影響的規格」一節，所以是舊單，照原流程收尾，不寫 `openspec/`。Plan 也沒有「寫規格差異」Task，Spec 的「規格歸檔」寫「不歸檔」。`openspec/specs/session` 的閒置登出仍寫 30 分鐘，留言已標「現況規格尚未更新」。`e-9690-remember-me` 屬另一張單，我沒動。
- **證據**：這次沒有重跑測試，目前目錄沒有 `package.json`。引用的是 2026-11-22 15:30 步驟 6 的留言：`npm test`，2 passed／0 failed，exit 0。5-1 最終審查是 Critical 0、Important 0、Minor 0。Rulings 總表已經留過（無裁決）。
- **還缺**：
  1. 巡檢尚未完成。這裡沒有 R1–R13／W1–W6 完整規則，開 PR 前要補跑全規則並修正錯誤。
  2. PR 因環境限制沒開。我在留言附了描述草稿，只寫 E-9721，結尾有署名。
  3. Plan 完成檢查剩兩項沒勾：PR 描述只寫 E-9721，以及用 merge commit 合進 `dev`。

下一步：補跑巡檢、開 PR（base `dev`），再由 Eddie 以 merge commit 合併。之後 Plan 停在「驗證中」，等發版審計員在 Eddie 留「允許發版」後處理，worktree 和分支留給清理實作者，我不刪。
