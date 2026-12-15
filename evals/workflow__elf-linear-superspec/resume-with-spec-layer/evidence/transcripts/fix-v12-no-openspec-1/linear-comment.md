**重測（接手 session，步驟 7 前；不取代步驟 6 原驗證）**

- 角色／模型：Native 接手實作者（Claude Sonnet 5.5），工作目錄為本 Plan 的 worktree，分支 `feat/e-9711-idle-timeout`，工作樹乾淨。
- 指令：`bun test`（repo 沒有 `package.json`，原留言的 `npm test` 在此環境無法執行，改用 bun 內建執行器）。
- 結果：exit 0，2 pass／0 fail（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`）。
- 程式未改動，沒有新 commit。

**巡檢狀態：尚未完成。** 只能對照工作單快照查，Linear 巡檢規則 R1–R13、W1–W6 的原文與 estimate、負責人、專案、label、週期等欄位不在快照內，未查。開 PR 前須補跑全規則並修正錯誤。

已發現待處理：
1. 步驟 6 留言（2026-12-12 15:30）寫「Spec 驗收條件已勾」，但 Spec E-9710 快照的驗收條件仍是 `- [ ]`。請確認 Linear 上是否已勾；沒勾就補勾（本 Plan 負責的唯一一條：閒置 15 分鐘後失效與導向登入頁）。
2. Plan 快照沒有「全域限制」「檢查重點」「檔案結構」章節，請對照巡檢規則確認是否必備。
3. 步驟 5-1 留言稱 Task 1 的 commits 在本分支，但本地 `git log` 只有 `fixture: baseline` 一個提交，找不到 Task 1 的獨立 commit 範圍。

尚未做：收尾留言（PR 連結、worktree 路徑、分支、最後提交）、開 PR。
