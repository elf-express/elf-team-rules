步驟 7 前歸檔（角色：實作者 Native，Claude Sonnet 5.5，與核准審計員、最終審查者不同 session）：

- 重跑驗證：此 worktree 沒有 package.json，`npm test` 無法執行（exit 1，ENOENT）；改用 `bun test`：2 pass／0 fail，exit 0。`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。
- 歸檔：`openspec archive e-9710-idle-timeout --yes` exit 0；只有 proposal 缺 Why／What Changes 的非阻擋警告與 `Task status: No tasks`，未補、未用 `--no-validate`／`--skip-specs`。Totals: + 0, ~ 1, - 0, → 0。
- 歸檔路徑：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（保留原 proposal 與差異）；活躍 change 已移出，`e-9690-remember-me` 未動。
- 合併對照：`openspec/specs/session/spec.md`「閒置登出」30 → 15 分鐘，兩個情境同步；「主動登出」不變。
- 歸檔 commit：d9b0968（`chore(E-9711): archive e-9710-idle-timeout change`）。

勾選：Plan 無新增項目要勾（步驟 1.1–3.1 已勾）；「完成檢查」兩項待 PR 開出與合併後再勾。Spec 驗收條件「閒置登出」前次留言已勾。

下一步：開 PR（base `dev`，描述只寫 E-9711），由最終審計（與實作者不同模型）審查、Eddie 合併並留「允許發版」。這個環境不推送、不開 PR。
