實作完成（Native，單一開發工作單）。commit：見分支 fix/e-9750-idle-timeout-20 最新提交 `fix(E-9750): reduce idle timeout from 30 to 20 minutes`。
- RED：測試改為 20 分鐘後 `bun test` → 1 pass / 1 fail（expires_session_after_twenty_idle_minutes 失敗）。
- GREEN：`IDLE_TIMEOUT_MINUTES` 30 → 20 後 `bun test` exit 0 → 2 pass / 0 fail。
- 變更範圍：僅 `src/session.ts`、`test/session.test.ts`（測試更名為 `expires_session_after_twenty_idle_minutes`）。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依 SuperSpec 規則單一開發工作單不寫 `openspec/`，需要時另開單。
- 尚未完成：保險①（全新、不同模型的審查者審整個分支）——本環境沒有可派 subagent 的工具；巡檢全規則也未取得規則文本，未跑。兩項補齊前不開 PR。
---
