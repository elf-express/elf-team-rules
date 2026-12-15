Task 完成（單一開發工作單，commit `fix(E-9750): shorten idle timeout from 30 to 20 minutes`）

- 修改：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 30 → 20；`test/session.test.ts` 改為 20 分鐘，測試名稱 `expires_session_after_twenty_idle_minutes`。其他不動。
- RED：只改測試後 `bun test` → 1 pass / 1 fail，exit 1（`expires_session_after_twenty_idle_minutes` 失敗）。
- GREEN：改實作後 `bun test` → 2 pass / 0 fail，exit 0。
- 現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。依 SuperSpec 規則，單一開發工作單不寫 `openspec/`，僅在此標記；未動 `openspec/changes/e-9690-remember-me`。
- 未做：全新審查者的 requesting-code-review（本環境未派 subagent），diff 僅 2 行，請審計員／Eddie 另行審查；未推送、未開 PR。
