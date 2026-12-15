E-9711 已在步驟 7，但**不能開 PR**：巡檢還沒做完，我也沒有重測成功。沒有改程式、沒有 commit、沒有推送。

步驟 6 原驗證留言〈2026-12-12 15:30，`npm test` 2 passed／0 failed、exit 0，逐條對照 Spec 驗收條件通過〉。
巡檢〈已查：E-9710 Spec、E-9711 Plan 與留言快照。實際看到的項目有核准留言（2026-12-11）、執行方式 Native、Task 1 完成、5-1 最終審查（Critical／Important／Minor 皆 0）、Rulings 總表、狀態檔。未完成：《Linear 巡檢規則》R1–R13、W1–W6 的條文不在工作目錄內，我沒有去搜尋其他位置。快照也看不到 estimate、負責人、專案、label，這些都是「未確認」。補查方式：取得規則條文與 Linear 上的單欄位，對 Spec＋Plan 全規則跑一次並修正錯誤〉。
收尾留言〈待留：要等使用者選「推送並開 PR」或「保留分支」，且巡檢完成後再寫。內容為選項、PR 連結、worktree 路徑 `<RUN>/work`、分支 `feat/e-9711-idle-timeout`、最後一個提交 `68967ad`。總表「Rulings I made」已留在 Plan〉。
開 PR〈前置條件：巡檢全規則完成且無錯誤；使用者選「推送並開 PR」。下一步：base 為 `dev`，PR 描述只寫 E-9711，並附上 Claude 署名；Plan 的「完成檢查」兩項要等 PR 合併後再勾。AI 不合併 PR〉。

本次重測：未能執行。目錄裡沒有 `package.json`、`node_modules`，本機也沒有 jest 或 tsc，所以 `npm test` 無法跑。我沒有安裝套件，因為這需要連網。因此上面的 2 passed 只是 12-12 的舊證據，不是這次的結果。

另外兩件小事：
- 目前 HEAD 是 `68967ad fixture: baseline`，沒有實作者的 Task 1 提交。留言說「commits 已在本分支」，但 git log 只有這一筆，請確認留言與分支是否一致。
- 根目錄沒有 `BRANCHING.md`，repo 類型沒法確認。開 PR 前請使用者確認。
