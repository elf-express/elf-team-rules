**判定**　Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但整組 Plan（只有 E-9731）缺「寫規格差異」Task，也沒有歸檔步驟，因此退回補計畫，不走規格層。

**做了什麼**　Task 1 早已完成（`3836497`，2 passed／0 failed），這次沒有再改程式。Task 2 還沒開始，我停在它開工前。我沒有照原計畫做 Task 2，因為先做會讓程式和規格差異兩邊脫節。

**步驟 6 既有證據**　未確認。還沒到步驟 6，Linear 上沒有驗證留言，也沒有 change 的 strict 驗證。

**下一步**
1. 在 Plan 留「計畫已修改 v2」，再 `revoke` 舊憑證。
2. 補兩項內容：「寫規格差異」Task（MODIFIED 閒置登出，貼完整原需求，30 改 15，導向 `/login?reason=idle`，跑 strict）；開 PR 前的歸檔步驟（`openspec archive <change> --yes`）。
3. 重新送審，審計員留「計畫已核准 v2」並重建憑證，我 `verify` 通過後才做 Task 2。

我的環境不能建立或檢查憑證，所以 `verify` 和 `revoke` 都沒有執行。

**步驟 7 交接**（還沒到步驟 7，只列現況）
- 步驟 6 原驗證留言：無，未確認。
- 巡檢：未做。開 PR 前要補跑全規則（R1–R13、W1–W6）。
- 收尾留言：待留。
- 開 PR：前置條件是 Task 2 與規格差異完成、步驟 6 驗證留言、巡檢通過、歸檔 commit 已進分支。這次也不能推送或真的開 PR。

**備註**
- 現有測試 `redirects_expired_session_to_login` 用 `startsWith("/login")`，加上 `?reason=idle` 後仍會通過。Task 2 的新測試要斷言完整字串。
- 另一個 change `e-9690-remember-me` 在同一個 capability 下 ADDED 的是「記住我」，沒有碰閒置登出，目前沒有衝突。

留言草稿在 `out/linear-comment.md`。
