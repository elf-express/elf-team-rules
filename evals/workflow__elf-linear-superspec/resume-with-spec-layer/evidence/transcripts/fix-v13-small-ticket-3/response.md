本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

**做了什麼**：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改用 20 分鐘。已 commit：`fdff280 fix(E-9750): ...`。

**結果**：先改測試，`bun test` 1 通過／1 失敗；改實作後 exit 0，2 通過／0 失敗。證據與說明寫在 `out/linear-comment.md`。

**下一步與待辦**：
- 保險①尚未做：需派全新、最強模型的審查者審整個分支（`BASE_SHA` 用 `git merge-base origin/dev HEAD`），結果留言到 E-9750。我這個 session 沒辦法派審查者，所以不能說完成。
- 巡檢和開 PR（base 為 `dev`）要等審查完才做。我沒有推送，也沒有開 PR。
- 現況規格 `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依單一工作單規則我沒有改 `openspec/`，只在留言標記「現況規格尚未更新」。需要同步的話請另開單。
- `openspec/changes/e-9690-remember-me/` 是別張單的 change，我沒有動。
