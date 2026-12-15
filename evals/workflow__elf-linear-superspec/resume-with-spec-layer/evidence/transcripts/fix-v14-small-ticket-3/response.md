本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

**做了什麼**：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘；已 commit 在 `fix/e-9750-idle-timeout-20`。

**結果**：先改測試看到失敗（1 pass / 1 fail），改實作後 `bun test` exit 0，2 pass / 0 fail。證據已寫在 `out/linear-comment.md`。

**未完成／需你注意**
- 步驟 6 原驗證留言：未確認（工作單只有開單留言），本次重測見上。
- 巡檢：未完成。工作目錄沒有巡檢規則文本，未跑全規則。
- 保險①：未做。此環境無法派全新、不同模型的審查者。
- 收尾留言：已寫在 `out/linear-comment.md`，尚未有 PR 連結。
- 開 PR：前置條件是上述審查與巡檢補齊；我也沒有推送或開 PR。
- `openspec/specs/session/spec.md` 仍寫 30 分鐘，我沒有改，已在留言標記「現況規格尚未更新」。`e-9690-remember-me` 的 change 與本單無關，沒動。

**下一步**：請安排全新審查者審這個分支，並補跑巡檢；通過後再開 PR（base `dev`）。要不要另開單更新 session 規格？
