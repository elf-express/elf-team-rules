步驟 3.2 完成：歸檔 `e-9710-idle-timeout`（已勾 Plan 步驟 3.2）。

- 前置：Plan 已核准（2026-12-11），步驟 3.2 在核准內容中；步驟 6 於 2026-12-12 15:30 已通過（測試 2 passed、change strict exit 0、逐條對照一致）。
- 指令（repo 根目錄）：`openspec archive e-9710-idle-timeout --yes`，exit 0。輸出：proposal 缺 `## Why`／`## What Changes` 的非阻擋警告、`Task status: No tasks`（預期，proposal 只含 Linear 連結）；`session: ~ 1 modified`；封存為 `2026-12-15-e-9710-idle-timeout`。
- 核對：`openspec/specs/session/spec.md` 與歸檔前相比只有「閒置登出」兩處 30 → 15；「主動登出」不變；活躍 change 已移出，`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留 `proposal.md` 與 `specs/session/spec.md`；`e-9690-remember-me`（別張單）未動。
- 歸檔 commit：`769622d`（`docs(E-9711): archive e-9710-idle-timeout change`）。
- 附註：歸檔後本環境沒有 package.json，未重跑 `npm test`，測試證據沿用 12-12 的步驟 6 留言，不當成這次重測。`openspec validate --specs --strict` 對 `session` 報 Purpose 太短（原有警告，非本單造成，未改動）。
- 下一步：開 PR（base `dev`，描述只寫 E-9711）；PR 以 merge commit 合併由 Eddie 處理。尚未勾「完成檢查」兩項。
