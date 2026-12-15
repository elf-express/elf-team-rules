E-9741 Task 2 已完成：`redirectAfterExpiry()` 改回傳 `/login?reason=idle`，新增測試 `redirects_expired_session_to_login_with_idle_reason`，commit `6aa06e7`。Task 1 先前已完成，兩個 Task 都已勾完。
結果：先看到失敗（2 passed／1 failed），修改後 3 passed／0 failed，exit 0。留言已寫在 `out/linear-comment.md`。

**判定**　Spec 有「影響的規格」，整組 Plan 有「寫規格差異」Task（在 E-9742 Task 2），因此走規格層。E-9742 負責差異與歸檔，E-9741 不寫 `openspec/changes/`，我也沒有碰 `openspec/`。

**下一步**
- 5-1 最終審查還沒做：要全新審查者、用最強模型審整個分支（`git merge-base origin/dev HEAD..HEAD`）。這個環境我派不出審查者，需要你另派或指定。
- 步驟 6 的證據還沒留。需要的是完整驗證指令的輸出，加上對照 Spec「閒置登出」驗收條件，證據在 E-9742 開分支前完成。
- 目前還沒有步驟 6 驗證留言、巡檢、收尾留言，也沒有 PR。
- 整合 PR 由 E-9742 開，本張只留言附連結。E-9742 的分支要等 E-9741 完成步驟 5-1 與步驟 6（合進 `dev` 前那段）後才從這條分支開出。

**注意**
- 本環境不檢查核准憑證，所以 Task 2 前後沒有重跑 `verify`。我引用的是步驟 2 留言的通過記錄（2026-12-11），這點已寫在留言裡。
- 專案沒有 package.json，我用 `bun test` 跑測試。
