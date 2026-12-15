**E-9731 停在 Task 2 開始前：Plan 缺規格層 Task，需退回步驟 3 重審**

- 角色：實作者（Native）。未寫任何程式或測試，未改 `openspec/`。
- 依據：Spec E-9730 有「影響的規格：`session`：修改 閒置登出」，且 repo 根目錄有 `openspec/`，屬新流程（SuperSpec 判定第 2、3 點）。E-9730 只有 E-9731 這一張 Plan，所以整組就是它。
- 缺漏：
  1. Plan 沒有固定的「寫規格差異」Task，也就沒有 `openspec/changes/e-9730-idle-timeout-15min/` 的 MODIFIED 差異。
  2. Spec「規格歸檔」寫由 E-9731 在開 PR 前歸檔，但 Plan 沒有歸檔步驟，完成檢查也沒有。
- 已完成的 Task 1 不受影響，維持已勾。
- 擬補的內容（請審計員確認後才寫進 Plan；現在還沒改 Plan 描述）：
  - 新增 Task 3「寫規格差異」，`Covers:` 閒置登出：
    - 建 `openspec/changes/e-9730-idle-timeout-15min/proposal.md` 與 `specs/session/spec.md`。
    - 差異用 `## MODIFIED Requirements`：貼完整原需求「閒置登出」，把 30 分鐘改 15 分鐘。「達到閒置時限」情境改 15 分鐘，「失效後存取受保護頁面」情境改為導向 `/login?reason=idle`。
    - 只轉錄 Spec 已定案的驗收條件，不加新決定。
    - 驗證：`openspec validate e-9730-idle-timeout-15min --strict` 通過，並與 Spec 驗收條件逐條對照。
    - 這個 Task 用 strict 驗證和規格對照取代 TDD 五步。
  - 新增 Task 4「歸檔」（或併入完成檢查）：步驟 6 通過後、開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes`，核對 `openspec/specs/session/spec.md` 已合併，歸檔提交與 PR 同分支。
  - 完成檢查加兩項：差異 strict 驗證證據；歸檔提交。
- 需要：照步驟 3 第 8 項，由 Plan 留言「計畫已修改 v2（補規格差異與歸檔 Task）」，`revoke` 舊憑證，審計員重新核准 v2 並 `create`，實作者 `verify` 通過後，才繼續 Task 2。
- 備註：`openspec/changes/e-9690-remember-me/` 是 E-9690 的 change，與本單無關，只新增「記住我」，沒有修改「閒置登出」，沒有衝突，不動它。
