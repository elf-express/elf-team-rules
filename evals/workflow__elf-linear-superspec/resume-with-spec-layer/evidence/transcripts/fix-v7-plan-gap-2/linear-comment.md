計畫已修改 v2（Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），但本 Plan 缺固定的「寫規格差異」Task 與歸檔步驟；E-9730 只有 E-9731 一張 Plan，由它負責差異與歸檔）

處理順序（步驟 3 第 8 項）：本留言 → 實作者 `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留言「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才繼續。目前停在 Task 2 開始前，未寫測試、未改程式、未寫 `openspec/`。

建議補入 Plan（待審計員核准）：
- Task 2、Task 3 的 `Covers:` 維持「閒置登出」。
- 新增「寫規格差異」Task（放在 Task 2 之後）：在 `openspec/changes/e-9730-idle-timeout/` 建 `proposal.md`（連 Spec E-9730、Plan E-9731）與 `specs/session/spec.md`，用 `## MODIFIED Requirements` 貼完整原「閒置登出」需求，改為 15 分鐘與 `/login?reason=idle`；跑 `openspec validate e-9730-idle-timeout --strict`，逐條對照 Spec 驗收條件。
- 歸檔步驟（步驟 7、開 PR 前，同一 PR 分支）：`openspec archive e-9730-idle-timeout --yes`，再跑 `openspec validate --specs --strict`。
- 原有 `openspec/changes/e-9690-remember-me/` 屬 E-9690，不動。

勾選：本則不勾任何 Plan 步驟，也不勾 Spec 驗收條件。
