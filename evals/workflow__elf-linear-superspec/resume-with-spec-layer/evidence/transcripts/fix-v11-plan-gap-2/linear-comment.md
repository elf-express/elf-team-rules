【E-9731 停在 Task 2 開始前：Plan 缺規格層 Task】（角色：實作者，Native）

- 判定：父 Spec E-9730 有「影響的規格」（session：修改 閒置登出），所以走規格層。E-9730 底下只有本張 Plan，整組沒有「寫規格差異」Task，也沒有最後一張 Plan 的「歸檔」步驟（Spec「規格歸檔」欄指定由 E-9731 開 PR 前歸檔）。
- 因此不開始 Task 2（步驟 2.1–2.5 皆未動、未勾），不寫測試、不改 `src/session.ts` 的 `redirectAfterExpiry()`。Task 1 已完成並提交，維持原狀。
- 計畫需要先修改並重新核准，順序：
  1. Plan 留言「計畫已修改 v2（原因：補規格差異 Task 與歸檔步驟）」
  2. 撤銷舊核准憑證（`revoke`）
  3. 補計畫並重新送審（建議補：固定的「寫規格差異」Task，把 Spec 的修改條件「閒置登出」轉錄成 `openspec/changes/e-9730-<英文短名>/` 的 `proposal.md` 與 `specs/session/spec.md`，MODIFIED 貼完整原需求，並跑 strict 驗證與逐條對照；以及開 PR 前歸檔的步驟 `openspec archive e-9730-<英文短名> --yes`。Task 2 的 `Covers:` 對應需求名稱「閒置登出」）
  4. 審計員留言「計畫已核准 v2」並重建憑證（`create`）
  5. 實作者 `verify` 通過後才繼續 Task 2
- 實作者不 `create` 憑證，也不自行改已核准的 Plan 描述。
- 其他：`openspec/changes/e-9690-remember-me/` 屬 E-9690，不是本單的 change；沒有 `tasks.md`；`openspec/specs/session/spec.md` 仍是 30 分鐘，要等歸檔才會更新。
- Spec 驗收條件「閒置登出」尚未勾（Task 2 與規格差異都還沒做，沒有證據）。步驟 6 驗證證據尚未產生。
