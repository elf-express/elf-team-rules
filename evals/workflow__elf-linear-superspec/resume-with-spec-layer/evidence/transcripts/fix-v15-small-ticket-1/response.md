E-9750 已完成並提交：`IDLE_TIMEOUT_MINUTES` 改為 20，測試期限與名稱（`expires_session_after_twenty_idle_minutes`）一併更新。
驗證：`bun test` 2 pass / 0 fail。留言已寫入 `out/linear-comment.md`；未推送、未開 PR。
需你決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與新行為不一致。單上要求「其他不動」，所以我沒改。要同步的話，請在本單補充範圍或另開單。
