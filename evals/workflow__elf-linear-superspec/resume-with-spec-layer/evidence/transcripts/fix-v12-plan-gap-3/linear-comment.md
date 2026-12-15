**E-9731 續做檢查：停在 Task 2 開始前（Native）**

- Task 1 已完成並勾選，commit 3836497（`feat(E-9731): shorten idle timeout to 15 minutes`）。這次沒有改程式，也沒有勾任何新項目。
- E-9730 有「影響的規格」一節（`session`：修改 閒置登出），所以走規格層。本 Spec 只有 E-9731 一張 Plan，Plan 只有 Task 1、2，沒有固定的「寫規格差異」Task，也沒有開 PR 前歸檔的步驟，Task 也沒有 `Covers:` 對應需求名稱。
- 照 SuperSpec，缺漏時要停在下一個 Task 開始前，退回步驟 3 補計畫。Task 2 先不開工。
- 請依步驟 3 第 8 項處理：Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續。
- 補的內容建議：Task 3「寫規格差異」，用 MODIFIED 貼完整「閒置登出」需求，改為 15 分鐘與 `/login?reason=idle`，只寫 `proposal.md` 與 `specs/`，跑 `openspec validate --strict`；另補歸檔步驟（`openspec archive e-9730-<短名> --yes`），在開 PR 前於同一分支執行。
- 現有的 `openspec/changes/e-9690-remember-me` 屬另一張單，沒有動。
