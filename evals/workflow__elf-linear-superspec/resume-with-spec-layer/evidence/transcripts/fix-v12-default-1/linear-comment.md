步驟 3.2 完成（勾選 Plan「驗證與歸檔」的步驟 3.2）：步驟 6 已通過（2026-12-12 15:30 留言），開 PR 前於本分支歸檔。

- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0。輸出：`session: update`、`~ 1 modified`、`Totals: + 0, ~ 1, - 0, → 0`、`Specs updated successfully`、封存為 `2026-12-15-e-9710-idle-timeout`。
- 非阻擋警告：proposal 缺 `## Why`／`## What Changes`，`Task status: No tasks`，屬只放 Linear 連結的 proposal 預期現象；未補內容，未用 `--no-validate`／`--skip-specs`。
- 核對：`openspec/changes/e-9710-idle-timeout/` 已移出；`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留 proposal 與 `specs/session/spec.md`；`openspec/specs/session/spec.md` 的「閒置登出」由 30 改為 15 分鐘，兩個情境完整，「主動登出」未變；`e-9690-remember-me` 未動。
- 歸檔 commit：`1dc48c8`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 未完成：「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）待開 PR 與合併後再勾。
