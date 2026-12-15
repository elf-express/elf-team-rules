**實作完成（E-9750，分支 `fix/e-9750-idle-timeout-20`，commit fdff280）**

- 改動：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。其餘未動。
- TDD：先改測試，`bun test` 1 通過／1 失敗（紅）；改實作後 `bun test` exit 0，2 通過／0 失敗（綠）。
- 本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層，未寫 `openspec/`。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘，含 Scenario「達到閒置時限」）。
- 保險①（全新審查者、最強模型審整個分支）：**尚未執行**，本 session 沒有派發審查者的能力，待補。
- 未開 PR、未推送。
