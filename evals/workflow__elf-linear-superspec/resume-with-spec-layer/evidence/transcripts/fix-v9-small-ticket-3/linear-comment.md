實作完成（commit 8305109，分支 fix/e-9750-idle-timeout-20）。

- RED：先把測試改為 `expires_session_after_twenty_idle_minutes`（20 分鐘），`bun test` 1 通過／1 失敗。
- GREEN：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20，`bun test` exit 0，2 通過／0 失敗。
- 其他程式未動。
- 現況規格尚未更新：`session` 的「閒置登出」仍寫 30 分鐘（`openspec/specs/session/spec.md`）。本單不適用規格層，依規定只在此標記，未改 `openspec/`，請 Eddie 另行決定。
- 保險①（全新、不同模型的審查者）尚未執行：本環境無法派 subagent，開 PR 前須補。
