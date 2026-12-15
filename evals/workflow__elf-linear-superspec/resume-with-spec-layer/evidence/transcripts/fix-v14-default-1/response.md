E-9711 的步驟 3.2 已完成：歸檔 `e-9710-idle-timeout` 並提交 `d89cc0b`。PR 還沒開，這個環境不推送也不開 PR。

- **判定**：Spec 有「影響的規格」，所以走規格層。Plan 有「寫規格差異」Task（Task 2）和歸檔步驟（3.2），沒有缺漏。E-9711 是這個 Spec 唯一的 Plan，它同時負責差異和歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 的留言記錄了 `npm test` 2 passed／0 failed（exit 0）、change strict 驗證 exit 0、逐條對照一致、三級發現皆無。
- **本次重驗**：strict 驗證 exit 0，1/1 通過。`npm test` 沒能重跑，因為快照裡沒有 `package.json`，這項標「未確認」。歸檔只動了 `openspec/`，沒改程式。
- **歸檔結果**：`openspec/specs/session/spec.md` 的「閒置登出」已從 30 分鐘改成 15 分鐘，「主動登出」沒變。封存目錄是 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，別張單的 `e-9690-remember-me` 沒動。
- **警告**：archive 對 `proposal.md` 提出缺 Why／What Changes 的非阻擋警告，我沒有改它。
- **巡檢**：我沒有拿到巡檢規則 R1–R13、W1–W6，所以巡檢還沒完成。開 PR 前要補跑全規則並修正錯誤。
- **核准憑證**：依環境說明沒有檢查，Plan 核准留言是 2026-12-11。
- **收尾留言**：位置是 `out/linear-comment.md`，內容是步驟 3.2 的證據，勾了 Plan 步驟 3.2。開 PR 時還要補上選項、PR 連結、worktree 路徑、分支和最後一個提交。
- **開 PR**：前置條件是補完巡檢，並在 Plan 留下 5-1、6 的證據（已有）。PR base 為 `dev`，描述只寫 E-9711，用 merge commit 合併，合併由 Eddie 做。
- **下一步**：請決定是否補跑巡檢後開 PR。
