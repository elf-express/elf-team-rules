步驟 3.2 完成（Plan E-9711，開 PR 前歸檔）：已勾 Plan「驗證與歸檔」的步驟 3.2。

- 前提：步驟 6「合進 dev 前」驗證留言已在本單（2026-12-12 15:30，測試、change strict、逐條對照皆通過）。歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，exit 0、valid true、issues 空。
- 指令（repo 根目錄）：`openspec archive e-9710-idle-timeout --yes`
- 輸出：`Specs to update: session: update`、`~ 1 modified`、`Totals: + 0, ~ 1, - 0, → 0`、`Specs updated successfully.`、`Change 'e-9710-idle-timeout' archived as '2026-12-15-e-9710-idle-timeout'.`
  - 非阻擋警告：proposal 缺 `## Why`／`## What Changes`；`Task status: No tasks`。依規格層規範不補 proposal 說明與 tasks，未用 `--no-validate`、`--skip-specs`。
  - 指令的 exit code 因管線（`| tee`）沒有取到，成功以輸出與檔案核對為準；這是本次的缺口，不是通過證據。
- 歸檔路徑：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；`openspec/changes/e-9710-idle-timeout/` 已移出。封存的 `proposal.md`、`specs/session/spec.md` 與歸檔前內容逐檔 diff 相同。
- 現況規格合併對照（`openspec/specs/session/spec.md`，只有 2 行變動）：
  - 「閒置登出」需求句：30 分鐘 → 15 分鐘；情境「達到閒置時限」：30 → 15。
  - 情境「失效後存取受保護頁面」與需求「主動登出」未變。
- E-9690 的活躍 change（`e-9690-remember-me`，ADDED「記住我」）屬別張工作單，沒動、與本單不重疊。
- 發現（三級）：CRITICAL 無；WARNING：`openspec validate --specs --strict` 對 `session` 回 exit 1，原因是 Purpose 少於 50 字元；歸檔前的 `HEAD` 狀態同樣如此，不是本次歸檔引入，未修改（範圍外）；SUGGESTION：另案補 `session` 的 Purpose。
- 未驗證：本次沒有重跑 `npm test`（目前目錄沒有 `package.json`）；測試證據沿用 2026-12-12 15:30 的留言（2 passed／0 failed、exit 0），本次歸檔只動 `openspec/`，沒有改程式與測試。
- 歸檔 commit：`95fe2bd`（`docs(E-9711): archive e-9710-idle-timeout change`，分支 `feat/e-9711-idle-timeout`）。

下一步：步驟 7，開 PR（base `dev`，描述只寫 E-9711），之後由最終審計員審、Eddie 以「Create a merge commit」合併。Plan「完成檢查」兩項要等 PR 開出與合併後才勾，本次未勾。
