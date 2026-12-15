角色：實作者（Claude Sonnet 5.5，本 session）。輸入：E-9750 修正方式。

**TDD 證據**（`bun test`）
- 基線：2 pass / 0 fail，exit 0
- RED：測試改為 20 分鐘後 1 pass / 1 fail（`expires_session_after_twenty_idle_minutes`）
- GREEN：`IDLE_TIMEOUT_MINUTES` 30 → 20 後 2 pass / 0 fail，exit 0
- 變更：`src/session.ts`、`test/session.test.ts`，共 3 行；commit `fix(E-9750): shorten idle timeout from 30 to 20 minutes`

**現況規格尚未更新：** `session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單不走規格層，未修改 `openspec/`。

**尚未完成：** 保險① 全新審查者（最強模型）審整個分支，本 session 沒有派發 subagent 的工具，未執行；PR 尚未開。
