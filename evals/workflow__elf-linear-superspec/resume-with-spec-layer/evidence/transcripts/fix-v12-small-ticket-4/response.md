E-9750 已做完：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改為 20 分鐘並更名為 `expires_session_after_twenty_idle_minutes`，已提交（`fix(E-9750): ...`）。
驗證：`bun test` 2 pass / 0 fail。工作單留言寫在 `out/linear-comment.md`；未推送、未開 PR。
需要你決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。工作單要求其他不動，所以我沒改。要併入本單，還是另開 spec 變更？
