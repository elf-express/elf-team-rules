本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 做了什麼：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 由 30 改為 20；`test/session.test.ts` 改為 20 分鐘，測試名稱改為 `expires_session_after_twenty_idle_minutes`。已 commit：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`。
- 結果：先只改測試，確認失敗（1 pass／1 fail）；再改實作，通過（`bun test test/session.test.ts`，2 pass／0 fail）。專案沒有 package.json，所以用 bun 跑。工作單留言已寫入 `out/linear-comment.md`。
- 下一步：
  - 保險①（全新審查者審整個分支）還沒做，這個環境無法派 subagent，要由使用者另派。
  - 步驟 7 的巡檢未確認，開 PR 前須補跑。
  - 現況規格 `openspec/specs/session/spec.md` 仍寫 30 分鐘。依規定只在留言標記「現況規格尚未更新」，不改 `openspec/`；`e-9690-remember-me` 是另一張單，我沒動。
  - 本環境不推送、不開 PR。
