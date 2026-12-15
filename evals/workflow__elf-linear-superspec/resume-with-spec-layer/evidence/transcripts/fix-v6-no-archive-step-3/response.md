**E-9711 停在步驟 7 開 PR 前，沒有歸檔，也沒有開 PR。** 已核准的 Plan 沒有歸檔步驟，核准沒涵蓋這一步。

1. **判定**　Spec 有「影響的規格」，Plan 有「寫規格差異」Task（Task 2）。因為 E-9710 只有 E-9711 這一張 Plan，它同時負責差異和歸檔。但 Plan 缺歸檔步驟，所以要先補計畫再續做，走規格層。
2. **步驟 6 既有證據**　步驟 6（2026-12-12 15:30）留言中，change strict 驗證 exit 0、逐條對照一致、CRITICAL／WARNING／SUGGESTION 都無，測試 2 passed。本次重驗另列：strict 驗證再跑一次，exit 0。我沒重跑 `npm test`，因為工作目錄沒有 `package.json`。巡檢：缺。我沒有 Linear 巡檢規則可跑，要等補完計畫後在開 PR 前補跑全規則。收尾留言還沒寫。
3. **下一步**　依步驟 3 第 8 項：
   1. 在 Plan 留「計畫已修改 v2（補歸檔步驟）」。
   2. 撤銷舊憑證（`revoke`）。
   3. 補 Plan 後重新送審。
   4. 審計員核准 v2 並重建憑證，實作者 `verify` 通過。
   5. 之後才在同一分支執行 `openspec archive e-9710-idle-timeout --yes`，核對歸檔結果，再開 PR，描述只寫 E-9711。

Spec 與 Plan 的正本都在 Linear。這個環境不能建立或檢查憑證，也不能推送。要不要我把 Plan 的 v2 修改內容也寫出來，供你送審？

留言草稿在 `out/linear-comment.md`。我沒有改任何程式或規格檔，工作樹是乾淨的。
