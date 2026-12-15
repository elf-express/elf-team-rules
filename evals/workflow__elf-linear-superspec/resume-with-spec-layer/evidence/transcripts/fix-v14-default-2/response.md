E-9711 的歸檔做完了，commit `769622d`。PR 還沒開，我也沒推送。

- **判定**：E-9710 Spec 有「影響的規格」，所以走規格層。整組只有 E-9711 一張 Plan，有「寫規格差異」Task（Task 2），歸檔步驟 3.2 也在這張。
- **步驟 6 既有證據**：2026-12-12 15:30 留言裡，change strict 驗證 exit 0（1 passed、0 failed），逐條對照一致，三級發現皆無。
- **歸檔**：`openspec archive e-9710-idle-timeout --yes` exit 0。
  - 現況規格 `session` 的「閒置登出」只有兩處 30 改 15，「主動登出」沒動。
  - 已封存到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
  - 別張單的 `e-9690-remember-me` 沒動。
- **留言**：已寫入 `out/linear-comment.md`，內容含指令、輸出、對照、SHA，並寫明已勾步驟 3.2。
- **沒做、沒驗**：
  - 這個環境沒有 `package.json`，所以我沒重跑 `npm test`。測試證據沿用 12-12 的留言，不算本次重測。
  - `openspec validate --specs --strict` 對 `session` 報 Purpose 太短。這是原有的警告，我沒改。
- **開 PR**：前置條件都齊了，包括 Plan 已核准、步驟 6 已通過、歸檔已提交。下一步是開 PR（base `dev`，描述只寫 E-9711）。
- **收尾留言**：還沒留。Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合併）尚未勾。
- **巡檢**：我沒有拿到規則 R1–R13、W1–W6 的全文，所以收尾巡檢未確認。開 PR 前需要補跑全規則並修正錯誤。
- **PR 合併與發版**：我不合併 PR。合進 `dev` 與「允許發版」都由 Eddie 處理。
