E-9750 已完成：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 改為 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並用 20 分鐘；已 commit（`fix(E-9750)`）。
驗證：`bun test` 2 pass / 0 fail。專案沒有 package.json，所以用 bun 內建的測試執行器跑。工作單留言已寫在 `out/linear-comment.md`。未推送、未開 PR。

需要你決定：`openspec/specs/session/spec.md` 的「閒置登出」需求與情境仍寫 30 分鐘，會和程式不一致。工作單寫「其他不動」，所以我沒改。要不要另開 OpenSpec change 同步？`e-9690-remember-me` 只新增需求，不會衝突。
