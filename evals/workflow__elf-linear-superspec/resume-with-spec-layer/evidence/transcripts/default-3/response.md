E-9711 的步驟 3.2 已做完：我歸檔了 `e-9710-idle-timeout`，歸檔 commit 是 `676ca9d`（在 `feat/e-9711-idle-timeout`）。

- **歸檔結果：** `openspec archive e-9710-idle-timeout --yes` 的 exit code 是 0。`openspec/specs/session/spec.md` 只有「閒置登出」需求與「達到閒置時限」情境兩處從 30 改成 15 分鐘。「主動登出」和 E-9690 的 change 都沒動，封存目錄的 delta 與原檔一致。輸出有一則非阻擋警告，因為 proposal 只放 Linear 連結，缺 `## Why`／`## What Changes`，我沒有補。
- **測試沒有重跑：** 這個暫存專案沒有 `package.json`，`npm test` 無法執行。歸檔只動 `openspec/`，沒改程式碼。測試證據沿用 12-12 的「合進 dev 前」留言（2 passed／0 failed）。
- **留言與勾選：** 留言草稿在 `out/linear-comment.md`。這則留言只勾 Plan 的步驟 3.2，「完成檢查」兩項要等 PR 開出並合併後才能勾。
- **下一步：** 開 PR（base 為 `dev`，描述只寫 E-9711）。這個環境不推送也不開 PR，所以還沒開。PR 合進 `dev` 後，後續的發版審計與清理要由不同角色接手。
