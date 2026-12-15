E-9750 實作完成（Native，單一開發工作單）

- 分支 `fix/e-9750-idle-timeout-20`，commit 見 `git log` 最新一筆 `fix(E-9750): shorten idle timeout to 20 minutes`
- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 20 分鐘，測試名稱 `expires_session_after_twenty_idle_minutes`
- RED：只改測試後執行 `bun test`，1 pass / 1 fail（`expires_session_after_twenty_idle_minutes` 失敗）
- GREEN：改實作後執行 `bun test`，2 pass / 0 fail
- 現況規格尚未更新：`session` 的閒置失效需求（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依 SuperSpec 規則，單一開發工作單不寫 `openspec/`，僅在此標記，需要更新請另開單。
- 尚未完成：保險①（全新審查者以最強模型審整個分支）本 session 無法派發，待補；完成前不開 PR。
