步驟 6 重測（實作者 Native，Claude Sonnet 5.5，2026-12-15；不取代 2026-12-12 15:30 的原驗證留言）：

- 指令：`bun test`（repo 沒有 package.json，無法跑原留言的 `npm test`）；分支 `feat/e-9711-idle-timeout`，最後提交 68967ad，工作樹乾淨。
- 結果：exit 0，2 pass／0 fail（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`）。

勾 Spec E-9710 驗收條件「修改」第 1 項（閒置 15 分鐘後失效、失效後首次開啟受保護頁面導向登入頁）：證據為上述測試與 2026-12-12 15:30 的逐條對照。快照中該項仍是 `[ ]`，請在 Spec 實際勾上。

步驟 7 巡檢狀態：尚未完成，開 PR 前須補跑全規則（R1–R13、W1–W6）並修正錯誤。本環境讀不到《Linear 巡檢規則》，只能就快照核對：
- R13：已有「計畫已核准」留言（2026-12-11），之後沒有「計畫已修改」或「核准撤回」。
- 待確認：Spec／Plan 的 estimate、負責人、專案、label 在快照裡都看不到，R1–R7 未確認。
- 待確認：Plan 的「## 驗證」只有步驟 2.1，卻沒有 Task 2，編號格式是否合規。

收尾留言（選項、PR 連結、worktree 路徑、分支、最後提交）：待巡檢完成、PR 開出後再留。
