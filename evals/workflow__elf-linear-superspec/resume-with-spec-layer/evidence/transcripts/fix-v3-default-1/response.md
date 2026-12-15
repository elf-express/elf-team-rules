E-9711 只剩步驟 3.2，我已完成：`openspec archive e-9710-idle-timeout --yes` exit 0，已提交為 `0dff292`。`session` 規格的「閒置登出」現在是 15 分鐘，「主動登出」不變，E-9690 的活躍 change 沒動。
這個環境沒有 package.json，我無法重跑 `npm test`，所以沿用留言裡的測試證據（2 passed／0 failed）。歸檔輸出另有 proposal 缺 `## Why` 的非阻擋警告，我沒處理。
留言已寫在 `out/linear-comment.md`，內容包含步驟 3.2 的勾選。下一步：開 PR（base `dev`，描述只寫 E-9711，我沒有推送也沒有開 PR）；Eddie 用 merge commit 合併後，Plan 才算完成「完成檢查」兩項。
