步驟 3.2 完成（勾 Plan 步驟 3.2）：開 PR 前歸檔。

- 角色／模型：實作者（Claude Sonnet 5.5），本 session 接續 E-9711；輸入範圍：分支 `feat/e-9711-idle-timeout` 目前 HEAD。
- 歸檔前重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` → exit 0，1 passed／0 failed。
- 歸檔：`openspec archive e-9710-idle-timeout --yes`（repo 根目錄）→ exit 0；輸出 `session: update`、`~ 1 modified`、Totals `+0 ~1 -0 →0`，封存為 `2026-12-15-e-9710-idle-timeout`。proposal 缺 `## Why`／`## What Changes` 與 `Task status: No tasks` 為預期的非阻擋警告，未補寫、未用 `--no-validate`。
- 合併對照：`openspec/specs/session/spec.md`「閒置登出」需求與「達到閒置時限」情境 30 → 15；「失效後存取受保護頁面」情境與「主動登出」需求未變。`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留原 `proposal.md` 與 `specs/session/spec.md`；活躍 change 已移出，`e-9690-remember-me`（別張單）未動。
- 歸檔 commit：`8805eb5`（`chore(E-9711): archive e-9710-idle-timeout spec change`）。

尚未做：巡檢全規則自查（本環境取不到 R1–R13／W1–W6 規則原文，待補跑並修正錯誤）；開 PR（base `dev`，描述只寫 E-9711）；「完成檢查」兩項待 PR 合併後再勾。
