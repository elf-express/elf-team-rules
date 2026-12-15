**E-9731 接續檢查：停在 Task 2 開始前（Native 實作者）**

- 狀態：Task 1 已完成（commit 3836497）；Task 2 未開始，未寫測試、未改程式。
- 原因：父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），本 Plan 整組只有這一張，但 Plan 沒有固定的「寫規格差異」Task（`Covers:` 只標「閒置登出」，沒有對應的差異 Task），也沒有「開 PR 前歸檔」步驟。依 SuperSpec 規則，缺漏要在下一個 Task 開始前停下，退回步驟 3 補計畫。
- 需補的內容（Plan 改動，實作者不自行改已核准的描述）：
  1. 新增固定 Task「寫規格差異」：把 Spec 的 MODIFIED 驗收條件轉錄到 `openspec/changes/e-9730-idle-timeout/`（只有 `proposal.md` 與 `specs/session/spec.md`；MODIFIED 貼完整原需求「閒置登出」並改為 15 分鐘與 `/login?reason=idle`），驗證用 `openspec validate --strict`，不產生 `tasks.md`。
  2. 在步驟 6 之後、開 PR 前加「歸檔」步驟：`openspec archive e-9730-idle-timeout --yes`。
  3. Task 2 的 `Covers:` 與測試名稱維持，但需標明對應需求名稱「閒置登出」。
- 請處理：Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ `revoke` 舊憑證 → 審計員重新核准並 `create` → 實作者 `verify` 通過後才繼續。
- 另注意：`openspec/changes/e-9690-remember-me/` 屬 E-9690，與本單無關，不碰。
- 本則未勾選任何 Plan 項目。
