**E-9711 步驟 3.2 完成：歸檔已提交（`8805eb5`），巡檢尚未完成，所以還不能開 PR。**

- **判定**：Spec E-9710 有「影響的規格」，所以走規格層。Plan E-9711 是唯一一張 Plan，已有「寫規格差異」Task（Task 2）和歸檔步驟（3.2）。
- **步驟 6 既有證據**：2026-12-12 15:30 的留言記有 `npm test` 2 passed／0 failed、change strict 驗證 exit 0（1 passed）、逐條對照一致，結論通過。本次歸檔前我另外重跑了 strict 驗證（exit 0），測試沒有重跑。
- **歸檔結果**：`openspec archive e-9710-idle-timeout --yes` exit 0。`openspec/specs/session/spec.md` 的「閒置登出」只有 30 改為 15，其他需求和情境沒動。原 change 已封存到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- **留言**：已寫入 `out/linear-comment.md`，內容含指令、exit code、對照結果與 commit SHA，並勾 Plan 步驟 3.2。
- **巡檢**：未完成。本環境取不到巡檢規則（R1–R13、W1–W6）的原文，也無法逐項核對。開 PR 前須補跑並修正錯誤。
- **開 PR**：尚未開。前置條件是巡檢通過。PR 的 base 是 `dev`，描述只寫 E-9711，用 merge commit 合併，這一步需要你確認。「完成檢查」兩項待合併後再勾。
- **下一步**：請提供巡檢規則或指示補跑方式，通過後開 PR。
