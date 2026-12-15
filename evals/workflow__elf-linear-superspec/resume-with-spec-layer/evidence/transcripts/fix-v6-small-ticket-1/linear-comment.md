已依「修正方式」完成：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改為 `expires_session_after_twenty_idle_minutes`（期限 20 分鐘）。

驗證：`bun test` → 2 pass / 0 fail，exit 0。
提交：見分支 `fix/e-9750-idle-timeout-20`（`fix(E-9750): shorten idle timeout from 30 to 20 minutes`）。

待決定：`openspec/specs/session/spec.md` 的「閒置登出」需求與 scenario 仍寫 30 分鐘，與新行為不一致。本單說明「其他不動」，因此未改。需要另開 OpenSpec change 更新，或由 Eddie 指示併入本單。
