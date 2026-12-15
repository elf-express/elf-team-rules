**E-9731 停在 Task 2 開始前：Plan 缺「寫規格差異」Task 與歸檔步驟**

- 依據：父 Spec E-9730 有「影響的規格：`session`：修改 閒置登出」，repo 根目錄有 `openspec/`，且 E-9730 只有 E-9731 一張 Plan。整組合計沒有「寫規格差異」Task，Plan 也沒有最後一張 Plan 要做的歸檔步驟。`openspec/changes/` 底下只有 E-9690 的 change，不屬於本單。
- 處置：Task 2 尚未開始，沒有寫測試、沒有改 `src/`，也沒有寫 `openspec/`。Task 1 的 commit（`feat(E-9731): shorten idle timeout to 15 minutes`）不受影響。
- 需要的補充（供審計員重審）：
  1. 新增固定 Task「寫規格差異」：Covers: 閒置登出，在 `openspec/changes/e-9730-idle-timeout/` 寫 `proposal.md` 與 `specs/session/spec.md`。以 MODIFIED 貼完整原需求，改成 15 分鐘與導向 `/login?reason=idle`，並跑 `openspec validate --strict`。
  2. 在 Plan 加歸檔步驟：步驟 6 通過後、開 PR 前，執行 `openspec archive <change> --yes`。
  3. 任何一步都不新增 `tasks.md`。
- 重審順序（步驟 3 第 8 項）：Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 審計員 `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並 `create` 憑證 → 實作者 `verify` 通過後，才從 Task 2 續做。
- 請 Eddie／審計員處理。目前沒有勾選任何 Spec 或 Plan 項目。
