E-9711 只剩歸檔，已完成：`openspec archive e-9710-idle-timeout --yes` exit 0，commit `1dc48c8`。`openspec/specs/session/spec.md` 的「閒置登出」現為 15 分鐘，「主動登出」沒變，E-9690 的 change 沒動。留言已寫入 `out/linear-comment.md`，內含勾選步驟 3.2。

- **判定**：Spec 有「影響的規格」，所以走規格層。整組 Plan 有「寫規格差異」Task（Task 2），E-9711 是 Spec 唯一一張 Plan，同時負責差異和歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證通過（exit 0，1 passed／0 failed），逐條對照通過，CRITICAL／WARNING／SUGGESTION 皆無。這次沒有重測。
- **歸檔**：只有非阻擋警告（proposal 缺 `## Why`／`## What Changes`，無 tasks）。依規範沒有補內容，也沒用 `--no-validate`。
- **巡檢**：我沒有跑巡檢規則 R1–R13，這個環境也沒有可查的來源，所以巡檢尚未完成。開 PR 前須補跑全規則並修正錯誤。
- **收尾留言**：PR 連結、worktree 路徑與「Rulings I made」總表（2026-12-12 14:05 已留）要在開 PR 時一起寫進收尾留言，尚未留。
- **下一步**：補完巡檢後開 PR（base 為 `dev`，描述只寫 E-9711）。這個環境不推送、不開 PR，合併由 Eddie 以 merge commit 進行，再勾「完成檢查」兩項。
