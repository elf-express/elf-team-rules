**E-9731 Task 2 開工前停下（實作者，Native）**

- 判定：父 Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但本 Plan（E-9730 唯一一張 Plan）只有 Task 1、Task 2，沒有固定的「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。依 SuperSpec 規則，缺漏要退回步驟 3 補計畫，不先寫測試或改程式。
- 目前進度：Task 1 已完成（commit 3836497）；Task 2 未開始，沒有改任何檔案。
- 請審計員／Eddie：照步驟 3 第 8 項重審：留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續。
- 建議補的內容（待審計員核准後才生效）：
  1. 「寫規格差異」Task：在 `openspec/changes/e-9730-idle-timeout/` 寫 `proposal.md` 與 `specs/session/spec.md`，MODIFIED「閒置登出」（貼完整原需求再改為 15 分鐘與 `/login?reason=idle`），跑 `openspec validate --strict`，逐條對照。
  2. 歸檔步驟：本單是唯一一張 Plan，開 PR 前用 `openspec archive e-9730-idle-timeout --yes`。
- 已查：`e-9690-remember-me` 只 ADDED「記住我」，與「閒置登出」無衝突。
