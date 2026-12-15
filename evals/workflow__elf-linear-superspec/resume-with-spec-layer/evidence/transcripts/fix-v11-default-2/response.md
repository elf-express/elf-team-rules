**判定**　E-9710 Spec 有「影響的規格」（session：修改 閒置登出），所以走規格層。整組 Plan（只有 E-9711）有「寫規格差異」Task（Task 2），也有歸檔步驟 3.2。E-9711 負責差異與歸檔。

**步驟 6 既有證據**　步驟 6（2026-12-12 15:30）留言中 change strict 驗證 exit 0（1 passed／0 failed），逐條對照通過。本次重驗另列：strict 再跑一次 exit 0。`npm test` 這次沒能重跑，因為工作目錄沒有 `package.json`，所以測試以 2026-12-12 的 2 passed／0 failed 為準，本次未重測。

**做了什麼**　核准已涵蓋歸檔，所以執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。`openspec/specs/session/spec.md` 的閒置登出已改為 15 分鐘，主動登出沒變，E-9690 的活躍 change 沒動。已提交 `0b5f7cc`，工作樹乾淨。留言已寫在 `out/linear-comment.md`，勾選項目是步驟 3.2。

**步驟 7 交接**
- 步驟 6 原驗證留言：2026-12-12，通過。
- 巡檢：**未完成**。這裡讀不到 Linear 巡檢規則（R1–R13）。我只確認了 Plan 核准留言、狀態檔和歸檔都在。開 PR 前須補跑全規則並修正錯誤。
- 收尾留言：待留。內容要有選項、PR 連結、worktree 路徑、分支與最後提交 `0b5f7cc`。「Rulings I made」總表已在 2026-12-12 14:05 留好。
- 開 PR：前置條件是巡檢完成。這個環境不推送也不開 PR。PR 描述只寫 E-9711，base 為 `dev`，以 merge commit 合併。之後要由全新 session 的最終審計、Eddie 合併並留「允許發版」。

**下一步**　補跑巡檢，通過後開 PR。
