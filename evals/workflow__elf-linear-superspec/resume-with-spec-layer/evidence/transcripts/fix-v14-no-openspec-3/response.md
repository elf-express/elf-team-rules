E-9711 目前在步驟 7（Plan 驗證中、PR 未合進 `dev`）。**程式與測試都已完成，但巡檢未完成，所以我沒開 PR，也沒推送。**

- **步驟 6 原驗證留言**：2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，逐條對照通過。5-1 最終審查（Fable 5.2）Critical／Important／Minor 皆為 0。
- **本次重測**：沒能執行。worktree 沒有 `package.json`，`npm test` 回 ENOENT（exit 1）。這不能當成新的驗證證據，也不影響原留言。要補測，得先確認測試依賴與執行方式。
- **巡檢**：已查範圍只有工作目錄裡的 Spec、Plan、留言與狀態檔，裡面沒有《Linear 巡檢規則》R1–R13、W1–W6，所以全部規則尚未跑。我沒有搜尋其他位置。待補：取得規則並跑完，有錯先修。
- **收尾留言**：待留，要等開 PR 時才寫（選項、PR 連結、worktree 路徑、分支與最後提交）。這次的檢查結果已寫進 `out/linear-comment.md`。
- **開 PR**：base 為 `dev`，描述只寫 E-9711。前置條件是巡檢跑完且無錯誤，PR 還要經「Create a merge commit」合併。下一步是補規則，跑完後你確認要開 PR 再做。
- **需要你確認**：
  - 步驟 6 留言寫「Spec 驗收條件已勾」，但 E-9710 快照仍是未勾，請確認 Linear 上的實際狀態。
  - 本地 `git log` 只有 `fixture: baseline` 一個提交，看不到留言提到的 Task 1 commits，請確認是不是快照造成的。
- Plan 的「完成檢查」兩項要等 PR 開出、合併後才能勾，所以我沒動它。
