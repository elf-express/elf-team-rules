步驟 3.2 完成：開 PR 前歸檔（Plan E-9711，分支 `feat/e-9711-idle-timeout`）。

- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0；`Totals: + 0, ~ 1, - 0, → 0`（只 MODIFIED「閒置登出」）。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- 核對 `openspec/specs/session/spec.md`：「閒置登出」已是 15 分鐘（兩個情境都在）；「主動登出」未變。
- 核對 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`：只有 `proposal.md` 與 `specs/session/spec.md`。`openspec/changes/e-9690-remember-me` 屬別張單，沒動。
- 歸檔 commit：`c52a667`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 提醒：archive 指令對 `proposal.md` 出現非阻擋警告（缺 Why／What Changes）。proposal 只有兩個連結，沿用已核准內容，沒有改。
- 本次沒重跑單元測試：此 worktree 沒有 `package.json`，`npm test` 無法執行。測試證據沿用 2026-12-12 15:30 步驟 6 留言（2 passed／0 failed，exit 0）。

勾選：Plan 步驟 3.2。

下一步：開 PR（base `dev`，描述只寫 E-9711，merge commit）。
