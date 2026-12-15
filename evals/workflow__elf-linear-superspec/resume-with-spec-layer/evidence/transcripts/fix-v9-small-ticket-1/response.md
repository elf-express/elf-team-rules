E-9750 已完成：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試期限與名稱（`expires_session_after_twenty_idle_minutes`）一併更新，已提交。

- 驗證：`bun test` exit 0，2 pass / 0 fail（專案沒有 package.json，我用 bun 內建的 test runner 跑）。
- 留言已寫入 `out/linear-comment.md`。這次沒有推送，也沒有開 PR。
- 需要你決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，會和程式不一致。工作單說「其他不動」，所以我沒改，建議另開單同步。
- 還沒做不同模型的獨立審查，開 PR 前要補。
