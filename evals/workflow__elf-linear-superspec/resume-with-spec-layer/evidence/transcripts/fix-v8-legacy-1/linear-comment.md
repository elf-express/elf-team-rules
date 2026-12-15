步驟 7 接手檢查（E-9721，Native）：

- 判定：Spec E-9720 沒有「影響的規格」一節，屬舊單，不走規格層、不寫 `openspec/`。
- 現況規格尚未更新：`session` 的「閒置登出」仍寫 30 分鐘（`openspec/specs/session/spec.md`）。Spec 的「規格歸檔」寫「不歸檔」，本單不處理，請 Eddie 決定是否另開單。
- 步驟 6 原驗證留言（2026-11-22 15:30，2 passed／0 failed、exit 0）仍有效。本次沒有重跑：目錄內沒有 `package.json`，無法執行 `npm test`。
- 巡檢 R1–R13 尚未完成：這個環境讀不到巡檢規則全文與 Linear 的欄位（estimate、負責人、專案、週期），開 PR 前須補跑並修正。
- 尚未開 PR，也未推送。收尾留言（選項、PR 連結、worktree 路徑、分支與最後提交）待開 PR 時補。
- 完成檢查「PR 描述只寫 E-9721」「以 merge commit 合進 `dev`」尚未勾。
