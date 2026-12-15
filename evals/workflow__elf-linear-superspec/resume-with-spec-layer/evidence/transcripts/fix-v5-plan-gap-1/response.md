E-9731 續做：Task 1 已完成（`3836497`）。Task 2 **還沒開始**，我停在開始前，沒有寫測試也沒有改程式。

**停下的原因**
- 父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），repo 有 `openspec/`。所以本單走規格層。
- 本 Spec 只有 E-9731 一張 Plan。Plan 必須有「寫規格差異」Task，並由最後一張 Plan 在開 PR 前歸檔。
- 已核准的 Plan 只有 Task 1、Task 2，兩者都沒有。Spec 的「規格歸檔」也寫明由本單歸檔。
- 這個缺漏不能由我用裁決補上，也不能當成舊單照原流程做。

**下一步（需要 Eddie 或審計員）**
1. 在 Plan 留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」。
2. 用建立器 `revoke` 舊憑證，補計畫後重新送審。
3. 審計員留言「計畫已核准 v2」並重建憑證，我 `verify` 通過後才做 Task 2。

留言草稿在 `out/linear-comment.md`，未勾選任何項目。

**待補計畫時要注意**
- 目前 `src/session.ts` 的 `redirectAfterExpiry()` 仍回傳 `/login`。
- Task 2 的內容本身沒有問題。測試 `redirects_expired_session_to_login_with_idle_reason` 會斷言 `/login?reason=idle`，之後也要更新現有的 `redirects_expired_session_to_login`。
- 規格差異應 MODIFIED「閒置登出」，貼完整原需求，並把 30 分鐘改成 15 分鐘、導向改成 `/login?reason=idle`。
- `openspec/changes/e-9690-remember-me` 是別張單（E-9690）的 change，我不會動它。
