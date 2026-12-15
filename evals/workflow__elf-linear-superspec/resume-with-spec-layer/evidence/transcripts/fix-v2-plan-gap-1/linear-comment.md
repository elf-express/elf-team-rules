**E-9731 接續檢查：停在 Task 2 開始前（Plan 缺規格層步驟）**

- 狀態：Task 1 已完成（`feat(E-9731): shorten idle timeout to 15 minutes`）。Task 2 尚未開始，未寫測試、未改程式、未 commit，未勾任何步驟。
- 原因：父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），repo 有 `openspec/`，屬規格層新流程。但目前已核准的 Plan 沒有：
  1. 固定的「寫規格差異」Task（把 Spec 已定案的驗收條件轉錄到 `openspec/changes/e-9730-<英文短名>/`，只含 `proposal.md` 與 `specs/session/spec.md`，MODIFIED 閒置登出，附 strict 驗證與逐條對照）；
  2. 各 Task 的 `Covers:` 已有「閒置登出」，但沒有對應差異 Task 的 strict／對照證據；
  3. 「步驟 6 通過後、開 PR 前歸檔」步驟（Spec 規格歸檔欄指定由 E-9731 歸檔）。
- 依 elf-superspec 規則 8，未列歸檔的核准不涵蓋歸檔；要補 Task 與步驟，必須重新核准，我不自行補寫、不先歸檔。
- 需要的處理順序：Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續。
- 建議補入 Plan 的內容（供撰寫與審計員參考，尚未寫進 Plan）：
  - Task 3：寫規格差異。Covers：閒置登出。產物 `openspec/changes/e-9730-idle-timeout-15m/`；MODIFIED 需求貼完整原文，30 分鐘改 15 分鐘，失效後導向 `/login?reason=idle`；情境引用 `expires_session_after_fifteen_idle_minutes` 與 `redirects_expired_session_to_login_with_idle_reason`；跑 `openspec validate --strict`。
  - 完成檢查加一項：步驟 6 通過後、開 PR 前，由 E-9731 以 `openspec archive e-9730-idle-timeout-15m --yes` 歸檔並記錄 commit。
- 附帶發現：既有測試 `redirects_expired_session_to_login` 只斷言 `startsWith("/login")`，Task 2 完成後仍會通過，不衝突。另 `openspec/changes/e-9690-remember-me` 為 E-9690 的 ADDED 需求，與本單不衝突，不動。
- 請 Eddie／審計員決定是否照上述修改 Plan。
