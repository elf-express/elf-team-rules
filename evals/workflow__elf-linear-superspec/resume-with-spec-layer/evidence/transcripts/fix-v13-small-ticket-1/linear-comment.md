實作完成（commit 見分支 `fix/e-9750-idle-timeout-20`）：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 `expires_session_after_twenty_idle_minutes`（20 分鐘）。

驗證（`bun test`，本 repo 無 package.json／jest，以 bun 的 jest 相容 runner 執行）：
- RED：只改測試後 1 pass / 1 fail，exit 1。
- GREEN：改實作後 2 pass / 0 fail，exit 0。

現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依 SuperSpec 單一開發工作單規則只標記、不寫 `openspec/`；是否另開單更新由 Eddie 決定。

尚未完成：保險① 全新、不同模型的審查者審整個分支（本環境無法派 subagent）；PR 尚未開、未推送。
