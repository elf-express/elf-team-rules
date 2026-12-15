E-9711 目前停在步驟 7（收尾）。程式與步驟 6 驗證都已完成，但巡檢還沒完成，所以我沒有開 PR。這次沒有改任何程式或 commit。

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0。
- **巡檢**：未完成。R1–R13、W1–W6 的規則文件不在工作目錄，我沒有去搜尋其他位置。開 PR 前須補跑全規則並修正錯誤，補完後才能宣稱可開 PR。
- **收尾留言**：尚未留。我草擬了一則接手檢查留言，在 `out/linear-comment.md`。正式的收尾留言要等開 PR 後再留：選項、PR 連結、worktree 路徑、分支與最後一個 commit。
- **開 PR**：前置條件是巡檢補完、Plan 上已有「Rulings I made」總表（已有）。PR 的 base 是 `dev`，描述只寫 E-9711，並用 merge commit 合併。這個環境不推送也不真的開 PR，所以下一步要由有權限的人處理。開 PR 後，Plan 的兩個「完成檢查」才能勾。

**本次重測**（另列，不算原驗證）：repo 沒有 `package.json`，本機也沒有 jest，所以 `npm test` 跑不了。我改用 Node 24.15.0 直接呼叫 `src/session.ts`：
- 14 分鐘：未失效。
- 15 分鐘：失效。
- 30 分鐘：失效。
- `redirectAfterExpiry()`：回傳 `/login`。

這只是輔助檢查，不等於測試套件重跑。

**需要你處理**：
- Spec E-9710 的快照裡，驗收條件 checkbox 仍是 `[ ]`，但步驟 6 留言寫「已勾」。請在 Linear 正本確認。
- 原驗證引用的 `npm test` 在目前這份 repo 裡重現不了，請確認測試環境或補上 `package.json`。
