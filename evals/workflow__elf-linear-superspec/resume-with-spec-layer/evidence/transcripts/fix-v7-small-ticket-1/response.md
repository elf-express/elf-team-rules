E-9750 完成：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改為 20 分鐘並更名 `expires_session_after_twenty_idle_minutes`；已 commit（`fix(E-9750): ...`）。
驗證：`bun test` 2 pass、0 fail（專案沒有測試框架設定，用 bun 內建 runner）。留言已寫入 `out/linear-comment.md`。未推送、未開 PR。
需要你決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘（需求與情境各一處），與新行為不符。工作單寫「其他不動」，所以我沒改；要併入本單或另開單同步？
