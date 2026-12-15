E-9721 在步驟 7（收尾）。程式與測試已完成，我沒開 PR，因為巡檢還沒跑完。

1. **判定**　Spec 沒有「影響的規格」一節，屬舊單，不走規格層，照原流程收尾。本次沒動 `openspec/`。Plan 只有一張（E-9721），Task 1 的步驟 1.1–1.5 都已勾。
2. **步驟 6 原驗證留言**　2026-11-22 15:30，`npm test` 2 passed／0 failed，exit 0。逐條對照結論是通過，Spec 驗收條件已勾。5-1 最終審查（2026-11-22 14:00，Claude Fable 5.2）是 Critical／Important／Minor 各 0，Rulings 總表已留言。**本次未重測。**工作目錄沒有 `package.json`，跑不了 `npm test`，所以沿用原證據。
3. **巡檢**　**尚未完成，開 PR 前須補跑全規則並修正錯誤。**
   - 已查來源：`linear/` 內的 Spec、Plan、留言快照，工作目錄的程式與測試，已安裝 skill 內的規則文字。
   - 結果：快照可見的項目都對得上（核准、執行方式、勾選、審查、驗證留言）。
   - 缺項：《Linear 巡檢規則》R1–R13、W1–W6 的條文讀不到，我沒有去搜其他位置。Estimate、負責人、專案、label 等欄位也不在快照內，狀態是未確認。
4. **收尾留言**　待留。目前寫在 `out/linear-comment.md` 的是巡檢進度（未完成），不是最終收尾留言。PR 連結、worktree 路徑、分支與最後提交要等開 PR 後再留。分支是 `feat/e-9721-idle-timeout`。目前 git log 只看到一個 `fixture: baseline` 提交，所以快照裡看不到留言所說的 Task 1 提交。
5. **開 PR**　前置條件：先補齊巡檢，再選「推送並開 PR」。PR 的 base 是 `dev`，描述只寫 E-9721，結尾附 Claude Code 署名。合併由 Eddie 以「Create a merge commit」執行，AI 不合併。
   - 這個環境不推送也不真的開 PR，所以 PR 只能備好內容。
   - 合進 `dev` 後 Plan 會自動改為「驗證中」。發版與「已完成」要等 Eddie 的「允許發版」，之後由發版審計員處理。
   - 下一步：請提供巡檢規則條文與欄位資料，我補跑後再備 PR。
