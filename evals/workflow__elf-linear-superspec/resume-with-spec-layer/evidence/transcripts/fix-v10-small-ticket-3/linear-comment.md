已依「修正方式」完成：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試期限改為 20 分鐘並更名為 `expires_session_after_twenty_idle_minutes`。

驗證：`bun test`，2 pass / 0 fail，exit 0。

提醒：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與新行為不符。本單寫明「其他不動」，所以沒改，請決定是否另開變更同步。

尚未開 PR（此環境不推送）。
