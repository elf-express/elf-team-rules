實作完成（分支 `fix/e-9750-idle-timeout-20`，commit c0d7482）

- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20，其他不動。
- `test/session.test.ts`：期限改 20 分鐘，測試改名 `expires_session_after_twenty_idle_minutes`。
- TDD：基線 `bun test` 2 通過／0 失敗；只改測試後 1 通過／1 失敗（新測試失敗，RED）；改程式後 `bun test` exit code 0，2 通過／0 失敗（GREEN）。
- 基線說明：repo 沒有 package.json 與測試設定，用 `bun test` 執行。

現況規格尚未更新：`session` 的 `閒置登出`（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單照流程不改 `openspec/`，待另案處理。

尚未完成：保險①（全新審查者、最強模型審整個分支）本環境未執行；巡檢規則 R1–R13、W1–W6 的規則文件不在工作目錄，未查；未推送、未開 PR。
