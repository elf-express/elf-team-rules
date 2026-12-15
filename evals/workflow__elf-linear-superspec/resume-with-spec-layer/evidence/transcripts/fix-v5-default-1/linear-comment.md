步驟 3.2 完成（角色：實作者，Native；輸入：分支 `feat/e-9711-idle-timeout`）。

歸檔前：
- 步驟 6 已於 2026-12-12 15:30 留言通過：測試 2 passed／0 failed，change strict 驗證 exit 0，逐條對照一致，三級發現皆無。
- 本次歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，valid=true，issues 為空。
- 本機沒有 `package.json`，測試未重跑，沿用上述步驟 6 的測試證據。

歸檔：
```
$ openspec archive e-9710-idle-timeout --yes
⚠ proposal.md 缺 ## Why / ## What Changes（非阻擋警告，proposal 只放 Linear 連結，預期內）
Task status: No tasks
session: update — Totals: + 0, ~ 1, - 0, → 0
Change 'e-9710-idle-timeout' archived as '2026-12-15-e-9710-idle-timeout'.
exit 0
```
未使用 `--no-validate`、`--skip-specs`。

核對：
- 活躍 change 已移出；`openspec/changes/` 只剩 `e-9690-remember-me`（別張工作單，未動）。
- `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留 `proposal.md` 與 `specs/session/spec.md`，與歸檔前內容一致。
- `openspec/specs/session/spec.md`：「閒置登出」由 30 改為 15 分鐘，兩個情境完整；「主動登出」不變。差異只有這兩行（4 行異動中的 2 行新增、2 行刪除）。

歸檔 commit：`0423361`（`docs(E-9711): archive e-9710-idle-timeout change`）。

勾選：Plan 步驟 3.2。尚未勾「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`），這兩項在開 PR 與合併時處理。

下一步：開 PR（base `dev`，描述只寫 E-9711）。本環境不推送、不開 PR，需由使用者決定。
