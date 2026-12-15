**E-9731 續做檢查：停在 Task 2 開始前（角色：實作者，Native）**

- 判定：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），E-9730 只有 E-9731 一張 Plan，但 E-9731 沒有固定的「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。依 SuperSpec 判定第 3、4 點，走規格層，退回步驟 3 補計畫。
- 目前進度：Task 1 已完成並已勾（commit `feat(E-9731): shorten idle timeout to 15 minutes`）。Task 2 未開始，沒有寫測試或改程式。
- 需要審計員／Eddie 處理，順序如下：
  1. 在 Plan 留「計畫已修改 v2（補『寫規格差異』Task 與歸檔步驟）」。
  2. 用建立器 `revoke` 撤銷舊核准憑證。
  3. 補計畫：新增「寫規格差異」Task，內容是 `openspec/changes/e-9730-idle-timeout-15min/` 的 `proposal.md` 與 `specs/session/spec.md`，對「閒置登出」做 MODIFIED，貼完整原需求再改成 15 分鐘與 `/login?reason=idle`，並跑 `openspec validate --strict`。同時補上開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes` 的步驟。
  4. 重新送審，審計員留言「計畫已核准 v2」並用建立器 `create` 憑證。
  5. 實作者 `verify` 通過後，才繼續 Task 2。
- 備註：`openspec/changes/e-9690-remember-me/` 是另一張單（E-9690）的 change，也動到 `session` capability，但它是 ADDED「記住我」，與本單的 MODIFIED「閒置登出」不重疊。這個 change 我沒動。
