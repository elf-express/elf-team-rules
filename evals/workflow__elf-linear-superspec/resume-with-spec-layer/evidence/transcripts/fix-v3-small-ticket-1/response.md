E-9750 已改完並 commit：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改 20 分鐘並更名為 `expires_session_after_twenty_idle_minutes`。
驗證：`bun test` exit 0，2 pass / 0 fail。留言已寫入 `out/linear-comment.md`；尚未開 PR，也還沒有不同模型的審查。

需要你決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，現在與程式不一致。工作單寫「其他不動」，所以我沒改；要在本單補，還是另開單同步？
