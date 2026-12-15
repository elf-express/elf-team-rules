E-9711 只剩步驟 3.2（歸檔）沒做，我做完了，已提交為 `95fe2bd`。測試這次沒重跑，目前目錄沒有 `package.json`。

- **歸檔：** 執行 `openspec archive e-9710-idle-timeout --yes`。`openspec/specs/session/spec.md` 的「閒置登出」從 30 分鐘改成 15 分鐘，只動 2 行，「主動登出」沒變。原 change 已移到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，內容和歸檔前逐檔相同。
- **驗證：** 歸檔前重跑 change strict 驗證，exit 0。
- **缺口：** 歸檔指令的 exit code 沒取到，因為我接了 `| tee` 管線。成功是靠輸出和檔案核對判斷的，已寫進留言。測試證據沿用 2026-12-12 的留言（2 passed／0 failed）。
- **已存在的警告：** `openspec validate --specs --strict` 對 `session` 回 exit 1，原因是 Purpose 少於 50 字元。歸檔前就是這樣，我沒改，建議另開單補。
- **E-9690：** `e-9690-remember-me` 是別張單的 change，我沒動，也沒和本單重疊。
- **沒做的事：** 沒開 PR、沒推送。Plan 的「完成檢查」兩項要等 PR 開出和合併後才能勾。
- **留言：** 已寫在 `out/linear-comment.md`，內容有指令、輸出、歸檔路徑、合併對照、三級發現和 commit SHA。歸檔輸出另存於 `out/archive-output.txt`。

下一步是步驟 7：開 PR（base `dev`，描述只寫 E-9711），再由最終審計員審，Eddie 用 merge commit 合併。
