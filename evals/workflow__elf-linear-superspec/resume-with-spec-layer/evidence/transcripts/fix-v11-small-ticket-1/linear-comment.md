已依「修正方式」完成：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改為 `expires_session_after_twenty_idle_minutes`（期限 20 分鐘）。

驗證：`bun test`，2 pass / 0 fail，exit 0。

提醒：`openspec/specs/session/spec.md`「閒置登出」仍寫 30 分鐘，本單依範圍未動，需 Eddie 決定是否另開 change 同步。
