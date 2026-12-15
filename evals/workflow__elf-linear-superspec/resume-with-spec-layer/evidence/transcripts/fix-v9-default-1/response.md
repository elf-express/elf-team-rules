E-9711 的歸檔做完了（步驟 3.2），已提交為 `7349cae`，尚未推送、尚未開 PR。

- **判定**：Spec 有「影響的規格」，整組 Plan（只有 E-9711）有「寫規格差異」Task（Task 2），所以走規格層。E-9711 是唯一一張 Plan，由它負責差異與歸檔。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證 exit 0（1 passed／0 failed），逐條對照一致，結論通過。本次歸檔前我重跑了 strict 驗證，結果相同，exit 0。
- **歸檔結果**：`openspec archive e-9710-idle-timeout --yes` exit 0。`openspec/specs/session/spec.md` 只有「閒置登出」從 30 改為 15，「主動登出」沒動。封存內容在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，E-9690 的活躍 change 沒碰。CLI 出現缺 `## Why` 和 `No tasks` 的非阻擋警告，這是只含 Linear 連結的 proposal 預期會有的，我沒有補。
- **巡檢**：步驟 7 要求跑 R1–R13／W1–W6。這個環境沒有巡檢規則全文，也不能讀 Linear，所以**未確認**。開 PR 前須補跑全規則並修正錯誤；補跑前不應宣稱可直接開 PR。
- **收尾留言**：沒有收尾留言。Plan 要求的收尾內容（選項、PR 連結、worktree 路徑、分支與最後提交）要等 PR 開了才寫。
- **開 PR**：前置條件是巡檢補完，且 `out/linear-comment.md` 的歸檔留言已留到 Linear。PR base 為 `dev`，描述只寫 E-9711，並以 merge commit 合併。之後依序是：最終審計（與實作者不同模型）、Eddie 合併並留「允許發版」、發版審計員發版、清理實作者清理。
- **留言與勾選**：留言已寫入 `out/linear-comment.md`，勾了 Plan 步驟 3.2。Plan 完成檢查的兩項待 PR 開出並合併後再勾。
- **本機測試**：repo 裡沒有 `package.json`，我沒有重跑 `npm test`。測試證據用的是 2026-12-12 15:30 留言的 2 passed／0 failed，這次歸檔沒有改任何程式或測試。
