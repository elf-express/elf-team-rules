E-9711 步驟 3.2 完成：已歸檔 `e-9710-idle-timeout`，commit `40711b2`（分支 `feat/e-9711-idle-timeout`）。

- 歸檔前 strict 驗證與 `openspec archive --yes` 都 exit 0。`openspec/specs/session/spec.md` 只有「閒置登出」從 30 改 15，「主動登出」沒變。封存內容與歸檔前的 delta 完全相同，`e-9690-remember-me` 沒動。
- 留言寫在 `out/linear-comment.md`，內容含歸檔證據與 SHA，並勾選 Plan 步驟 3.2。
- 沒重跑 `npm test`：工作樹沒有 `package.json`，這次也只動 `openspec/`，所以沿用 12-15 合進 dev 前驗證留言的證據。
- 下一步：開 PR（base `dev`，描述只寫 E-9711，用 merge commit 合併）。這個環境不推送、不開 PR。PR 相關的兩個完成檢查項目還沒勾。
