步驟 7 歸檔（開 PR 前，E-9711 為 E-9710 唯一一張 Plan）：

- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0。非阻擋警告：proposal 缺 `## Why`／`## What Changes`、`Task status: No tasks`（proposal 只放 Linear 連結，符合預期，未補內容、未用 `--no-validate`／`--skip-specs`）。
- 合併結果：`Totals: + 0, ~ 1, - 0, → 0`；`openspec/specs/session/spec.md` 的「閒置登出」30 → 15 分鐘，兩個情境保留，「主動登出」未動。
- 歸檔路徑：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal、specs 原樣封存）；活躍 change 已移出。E-9690 的活躍 change 屬別張單，未動。
- 歸檔 commit：`f96be0c`（`chore(E-9711): archive e-9710-idle-timeout change`），工作樹乾淨。
- 注意：已核准的 Plan 沒有「歸檔」步驟（規格層範本要求最後一張 Plan 有）。我照 SuperSpec 規則 8 做了歸檔、沒有改 Plan 描述（改了會使核准失效）；請審計員確認是否接受，或要求補「計畫已修改 v2」。
- 尚未做：開 PR（本環境不推送、不開 PR）。PR 描述只寫 E-9711，base 為 `dev`，以 merge commit 合併。Plan「完成檢查」兩項待 PR 實際開出與合併後才勾，現在未勾。
