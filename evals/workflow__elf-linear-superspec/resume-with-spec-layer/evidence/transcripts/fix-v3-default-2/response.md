E-9711 步驟 3.2 已做完：`openspec archive e-9710-idle-timeout --yes` exit 0，提交為 `c3bfd87`。合併結果只有「閒置登出」的 30 改 15，「主動登出」沒動，E-9690 的 change 沒碰。留言已寫在 `out/linear-comment.md`，其中勾選 Plan 的步驟 3.2。

需要你注意：
- **測試沒重跑**：repo 沒有 `package.json`，`npm test` 跑不起來。這次歸檔沒改程式或測試，所以留言沿用 12-12 的 2 passed／0 failed，並標成未重驗。
- **`openspec validate --specs --strict` 不過**：`session` 的 Purpose 少於 50 字。這個問題歸檔前就有，我沒改。要不要處理請你決定，可能要另開單。
- **歸檔警告**：proposal 缺「## Why／## What Changes」。步驟 2.1 已定 change 只轉錄定案條件，所以我沒補。

下一步：開 PR 到 `dev`（描述只寫 E-9711，用 merge commit 合併）。這個環境不推送也不開 PR，所以這兩項沒勾。
