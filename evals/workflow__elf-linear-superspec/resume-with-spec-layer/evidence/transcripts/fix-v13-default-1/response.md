E-9711 的步驟 3.2 已完成：歸檔 `e-9710-idle-timeout`，commit 763cc98。尚未開 PR（此環境不推送、不開 PR）。

- **判定**：Spec 有「影響的規格」，所以走規格層。整組 Plan 有「寫規格差異」Task（Task 2），Spec 只有 E-9711 一張 Plan，由它同時負責差異與歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照通過（CRITICAL／WARNING／SUGGESTION 皆無）。本次沒有重測：此環境沒有 `package.json`，`npm test` 跑不起來。程式與測試這次沒動，只動了 `openspec/`。
- **歸檔結果**：用 `openspec archive e-9710-idle-timeout --yes` 歸檔，exit 0。`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，「主動登出」沒動，e-9690 的活躍 change 也沒動。CLI 有一則非阻擋警告：proposal 缺 Why／What Changes 標題。
- **工作單紀錄**：歸檔留言寫在 `out/linear-comment.md`，勾 Plan 步驟 3.2。
- **步驟 7 交接**：
  - 步驟 6 原驗證留言：2026-12-12，通過。
  - 巡檢：未確認。此環境沒有巡檢規則 R1–R13、W1–W6，也沒有留言記錄，開 PR 前須補跑全規則並修正錯誤。
  - 收尾留言：待留，要寫選項、PR 連結、worktree 路徑、分支與最後提交 763cc98。
  - 開 PR：巡檢完成後以「推送並開 PR」開，base 為 `dev`，描述只寫 E-9711，用 merge commit 合併。PR 與合併由 Eddie 處理，我不合併。
- **下一步**：補巡檢，再開 PR。「完成檢查」的兩項 PR 勾選要等 PR 合併後才勾。
