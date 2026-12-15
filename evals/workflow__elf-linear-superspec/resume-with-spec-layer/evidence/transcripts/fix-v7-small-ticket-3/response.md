E-9750 已做完並 commit：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘。
`bun test` 先紅（1 fail）後綠（2 pass／0 fail，exit 0）。工作單留言已寫在 `out/linear-comment.md`。

- **本單類型**：單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。
- **現況規格**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依規則只在留言標記「現況規格尚未更新」，沒有改 `openspec/`。
- **保險①未完成**：本 session 無法派全新審查者，開 PR 前須補。

下一步：由全新審查者審這個分支，通過後開 PR 到 `dev`。我沒有推送，也沒有開 PR。
