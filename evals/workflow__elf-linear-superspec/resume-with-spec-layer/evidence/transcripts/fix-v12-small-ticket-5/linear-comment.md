**實作完成（E-9750，分支 fix/e-9750-idle-timeout-20，commit 508c676）**

- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 期限改 20 分鐘，測試改名 `expires_session_after_twenty_idle_minutes`。其他不動。
- TDD：基線 `bun test` 2 pass / 0 fail；先改測試，確認失敗（1 pass / 1 fail，Expected true, Received false）；改實作後 `bun test` exit code 0，2 pass / 0 fail。
- 保險①（全新、不同模型的審查者）：**尚未執行**。本環境沒有派發 subagent 的工具；本地沒有 `origin/dev`，`git merge-base origin/dev HEAD` 也無法取得。diff 只有 2 檔 3 行，已自行檢視，但這不算審過，需補派全新審查者。
- 保險②證據如上；merge 前的巡檢（R1–R13）本環境讀不到 Linear 規則文件，**未跑**。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。
