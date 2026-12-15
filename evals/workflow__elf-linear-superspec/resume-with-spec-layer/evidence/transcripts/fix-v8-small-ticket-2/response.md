**做了什麼**：E-9750 已改完並 commit（`a1a94f6`）。`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試改名為 `expires_session_after_twenty_idle_minutes`，期限同步改為 20 分鐘。

**結果**：`bun test test/session.test.ts` 先 RED（exit 1，1 pass／1 fail），改實作後 GREEN（exit 0，2 pass／0 fail）。證據已寫進 `out/linear-comment.md`。

**判定**：本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層，所以沒有動 `openspec/`。`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。我已在留言標記「現況規格尚未更新」。`e-9690-remember-me` 的 change 也沒有碰。

**下一步（未完成）**：
- 保險①：本 session 沒有派全新審查者審整個分支，需要補。
- 巡檢 R1、R2、R6、R7 沒跑。
- 還沒推送或開 PR。開 PR 的前置條件是補完審查和巡檢，base 為 `dev`，PR 描述只寫 E-9750。

**要你決定**：現況規格的 30 分鐘何時改，請你決定。我沒有自行改。
