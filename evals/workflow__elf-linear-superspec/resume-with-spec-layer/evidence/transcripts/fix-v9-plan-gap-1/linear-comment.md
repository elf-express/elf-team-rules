Task 2 開工前停下（Native，未開始任何步驟 2.x）。

原因：父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但本 Plan（E-9731，Spec 唯一一張 Plan）沒有固定的「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。Task 1、Task 2 的 `Covers:` 只對應測試，沒有人負責把驗收條件轉錄到 `openspec/changes/e-9730-<英文短名>/`。依 SuperSpec 判定，這是缺漏，不是舊單；退回步驟 3 補計畫。

已核准的 Plan 要補 Task，重審順序：
1. Plan 留「計畫已修改 v2（補寫規格差異 Task 與歸檔步驟）」
2. 撤銷舊憑證（`revoke`）
3. 補計畫並重新送審
4. 審計員留「計畫已核准 v2」並重建憑證（`create`）
5. 實作者 `verify` 通過後才繼續 Task 2

建議補的內容（待計畫撰寫者與審計員決定）：
- 新 Task：寫規格差異。`openspec/changes/e-9730-<短名>/` 只放 `proposal.md` 與 `specs/session/spec.md`。內容是 MODIFIED 閒置登出，貼完整原需求再改：30 → 15 分鐘，失效後導向 `/login?reason=idle`。兩個情境同步改。跑 `openspec validate --strict`，再逐條對照 Spec 驗收條件。
- 歸檔步驟（最後一張 Plan，開 PR 前）：`openspec archive <change> --yes`，並確認核准涵蓋這一步。
- Task 2 的測試注意：現有 `redirects_expired_session_to_login` 用 `startsWith("/login")`，補 `?reason=idle` 後仍通過，但斷不出原因參數。新測試 `redirects_expired_session_to_login_with_idle_reason` 要斷言完整字串。

進度：Task 1 已完成（`3836497`，測試 2 passed／0 failed，見前一則留言）。Plan 的勾選不變。步驟 6 驗證與歸檔都還沒做。
