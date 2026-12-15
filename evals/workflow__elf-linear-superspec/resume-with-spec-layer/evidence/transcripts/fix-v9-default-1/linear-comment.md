步驟 3.2 完成（歸檔）：

- 角色／模型：實作者（Claude Sonnet 5.5），本 session；輸入範圍：分支 `feat/e-9711-idle-timeout`，歸檔前 HEAD `4951343`。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- `openspec archive e-9710-idle-timeout --yes`：exit 0；`session: update`、`~ 1 modified`、Totals `+0 ~1 -0 →0`。非阻擋警告：proposal 缺 `## Why`／`## What Changes`（只含 Linear 連結，依規格層規範不補）；`Task status: No tasks`（不產生 tasks.md）。未使用 `--no-validate`、`--skip-specs`。
- 核對：
  - `openspec/specs/session/spec.md` 只有「閒置登出」的需求與「達到閒置時限」情境由 30 改為 15；「失效後存取受保護頁面」與「主動登出」未變。
  - `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 有 `proposal.md` 與 `specs/session/spec.md`；活躍 change 只剩 `e-9690-remember-me`（別張單，未動）。
- 歸檔 commit：`7349cae`（`chore(E-9711): archive e-9710-idle-timeout change`）。

已勾：Plan 步驟 3.2。未勾：完成檢查兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`），待開 PR 與合併。
狀態：維持驗證中；尚未推送、尚未開 PR。
