**判定**　Spec 有「影響的規格」，整組 Plan（僅 E-9711 一張）有「寫規格差異」Task（Task 2），因此走規格層；E-9711 同時負責差異與歸檔。
**步驟 6 既有證據**　步驟 6 2026-12-12 15:30 留言中 change strict 驗證通過（exit 0）、逐條對照通過。本次重驗：strict 再跑 exit 0；`npm test` 因本機無 package.json 未能重跑，沿用原留言的 2 passed／0 failed。
**做了什麼**　執行 Plan 剩下的步驟 3.2：`openspec archive e-9710-idle-timeout --yes`，現況規格「閒置登出」已改為 15 分鐘，change 已封存，commit 014260b（歸檔提交）。留言草稿在 `out/linear-comment.md`。
**下一步**　巡檢 R1–R13 在此環境讀不到 Linear，尚未完成，開 PR 前須補跑全規則；PR（base `dev`，描述只寫 E-9711，merge commit）不由 AI 合併，也未推送。
