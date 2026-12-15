**E-9750 實作與驗證（Claude Sonnet 5.5，本 session 實作）**

- 分支 `fix/e-9750-idle-timeout-20`，commit `58d47b1`（`fix(E-9750): shorten idle timeout from 30 to 20 minutes`）。
- 變更：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 20 分鐘，測試名稱 `expires_session_after_twenty_idle_minutes`。其他不動。
- TDD：先改測試，`bun test` 失敗（1 pass / 1 fail，`expect(isExpired(start, later)).toBe(true)` 得到 false）；改實作後 `bun test` exit code 0，2 pass / 0 fail。
- 基線：origin/dev 在本環境不存在，無法算 merge-base；基線為 `a38c270`。

---
**現況規格尚未更新：`session` 的 `閒置登出`**

`openspec/specs/session/spec.md` 的需求仍寫 30 分鐘。本單是單一開發工作單，依規範只標記、不改規格；是否另開單更新由 Eddie 決定。

---
**待辦（未完成，不宣稱可開 PR）**

- 保險①：尚未派全新、不同模型的審查者審整個分支（本 session 沒有派發 subagent 的工具），需另行審查並留言。
- 巡檢：未取得《Linear 巡檢規則》，未完成，開 PR 前須補跑並修正。
- 未推送、未開 PR。
