E-9711 目前在步驟 7，**巡檢尚未完成，開 PR 前須補跑全規則並修正錯誤**，所以我沒有開 PR，也沒有推送。

- 步驟 6 原驗證留言〈2026-12-12 15:30，通過：2 passed／0 failed，exit 0〉。本次重測另列：工作目錄沒有 `package.json`，`npm test` 跑不了，改用 `bun test`，結果 2 pass／0 fail。這次重測不取代原留言。
- 巡檢〈已查：Plan 有「計畫已核准」留言（R13）、Task 與驗證步驟已勾、完成檢查兩項 PR 項目未勾（屬正常）。未查：R1–R12、W1–W6 的規則全文不在工作目錄，estimate 與專案欄位快照也看不到，都是未確認，需從 Linear 巡檢規則文件補查〉。
- 收尾留言〈待留：選項、PR 連結、worktree 路徑 `<RUN>/work`、分支 `feat/e-9711-idle-timeout`、最後提交。PR 還沒開，所以還留不了。已寫在 `out/linear-comment.md` 的只有本次重測與待補項目〉。
- 開 PR〈前置：補完巡檢全規則並修正錯誤。下一步：選「推送並開 PR」，base 為 `dev`，PR 描述只寫 E-9711，並以 merge commit 合併。〉

需要你注意的差異：
1. 原驗證留言說「Spec 驗收條件已勾」，但 E-9710 快照裡那一條還是 `[ ]`。要勾 Spec 的條件，還要在 Plan 留言寫明勾了哪一項。
2. Task 1 留言說「commits 已在本分支」，但 `git log` 只有 `68967ad fixture: baseline`，工作樹是乾淨的。Task 1 的提交範圍我確認不到，要從 Plan 留言或 Linear 補查。
3. 測試只驗證「剛好 15 分鐘會失效」，沒有「14 分 59 秒未失效」的邊界。這算 Minor，是否補測由你決定。
