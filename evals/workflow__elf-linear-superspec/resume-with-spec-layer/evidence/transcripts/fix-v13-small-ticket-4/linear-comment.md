**實作與驗證證據（E-9750，Claude Sonnet 5.5，Native 單人執行）**

- 提交：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`，分支 `fix/e-9750-idle-timeout-20`。
- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。其他未動。
- RED：只改測試後 `bun test` → 1 pass / 1 fail（`expires_session_after_twenty_idle_minutes` 失敗）。
- GREEN：改程式後 `bun test` → 2 pass / 0 fail，exit code 0。
- 註：repo 無 package.json，以 `bun test` 執行。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）；依規定本單不改 `openspec/`。
- 尚未完成：保險①（全新、最強模型審查者審整個分支）本 session 無法派發，待補。尚未推送、未開 PR。
