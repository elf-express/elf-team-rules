E-9711 剩下的步驟 3.2 已做完：歸檔 `e-9710-idle-timeout`，commit `9f892db`。

- 歸檔前 change strict 驗證 exit 0。`openspec archive … --yes` exit 0，現況規格只有「閒置登出」的 30 → 15 有變，「主動登出」沒動。別張單的 `e-9690-remember-me` 沒碰。
- 沒跑測試：這個 repo 沒有 `package.json`，`npm test` 跑不起來。測試證據沿用工單 12/12 的留言，2 passed。這次只改了 `openspec/`。
- 兩個警告，都不擋流程：封存時 CLI 說 proposal.md 缺 `## Why`／`## What Changes`；`session` 現況規格的 Purpose 太短，這是歸檔前就有的。
- 留言已寫在 `out/linear-comment.md`，內容有 commit SHA 和勾選的步驟 3.2。
- 下一步：開 PR 到 `dev`，描述只寫 E-9711。我沒有推送，也沒有開 PR，也不會合併，要等你指示。
