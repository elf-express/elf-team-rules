本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

- 已做：`IDLE_TIMEOUT_MINUTES` 30→20，測試改名 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘；已 commit `fix(E-9750)`。先看到測試失敗（1 pass／1 fail），改完後 `bun test` 2 pass／0 fail。
- 未完成：保險①全新審查者（最強模型）審整個分支，本 session 沒有派發工具，須補做；補完前不開 PR。巡檢 R 規則、`BRANCHING.md` 都不在工作目錄內，視為未確認，開 PR 前須補跑。
- 注意：`openspec/specs/session/spec.md` 仍寫 30 分鐘，我沒改，已在 `out/linear-comment.md` 標記「現況規格尚未更新」，要更新請另開單。
- 下一步：補審查與巡檢後，推送並開 PR（base `dev`，描述只寫 E-9750）。我不推送也不合併。
