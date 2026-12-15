E-9711 只剩步驟 3.2 沒做，我已完成：`openspec archive e-9710-idle-timeout --yes` 退出碼 0，歸檔 commit 是 `61ed103`。

- **歸檔前驗證**：strict 驗證重跑一次，1 passed／0 failed。
- **合併結果**：現況規格的「閒置登出」已改為 15 分鐘，「主動登出」沒動。封存內容在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的 change 沒有動。
- **留言**：已寫到 `out/linear-comment.md`，並註明勾選步驟 3.2。
- **提示**：archive 提醒 proposal.md 缺 `## Why`／`## What Changes`，這不影響歸檔。proposal 是核准後的內容，我沒有改。
- **我沒做的**：這個環境不推送、不開 PR，所以 PR 和「完成檢查」兩項還沒做。
- **下一步**：由你開 PR，base 設 `dev`，描述只寫 E-9711，並用 merge commit 合併。PR 合進 `dev` 後，Plan 會自動變「驗證中」。
