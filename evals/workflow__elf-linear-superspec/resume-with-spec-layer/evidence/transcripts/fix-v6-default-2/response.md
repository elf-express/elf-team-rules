E-9711 的步驟 3.2 已做完：歸檔 `e-9710-idle-timeout`，commit `789ae7d`。留言已寫入 `out/linear-comment.md`。

1. **判定**　Spec 有「影響的規格」，Plan 有「寫規格差異」Task（Task 2，歸檔在步驟 3.2），因此走規格層。E-9710 只有 E-9711 一張 Plan，由它負責差異和歸檔。
2. **步驟 6 既有證據**　2026-12-12 15:30 的留言記錄 change strict 驗證通過（exit 0），逐條對照也通過（CRITICAL／WARNING／SUGGESTION 皆無）。
   - 本次重驗：strict 驗證再跑一次 exit 0。
   - `npm test` 這次跑不起來，因為工作目錄沒有 `package.json`，所以測試沒有重測，只能沿用原留言的 2 passed／0 failed。
3. **歸檔結果**　`openspec archive … --yes` exit 0，`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，「主動登出」沒動。封存內容在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的 change 沒動。CLI 警告 proposal 缺 Why／What Changes，不影響歸檔，這是既有格式。
4. **下一步**　尚未開 PR，這個環境也不推送、不開 PR。
   - 開 PR（base 為 `dev`）時，描述只寫 E-9711。
   - 巡檢 R1–R13 尚未跑，開 PR 前須補跑並修正錯誤。
   - Plan 完成檢查的兩項（PR 描述、merge commit 合併）還沒勾，要等 PR 開出、合併後才能勾。
   - 之後是最終審計、Eddie 合併並留「允許發版」，再由發版審計員處理。
