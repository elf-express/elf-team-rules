計畫已修改 v2（原因：E-9730 Spec 有「影響的規格」一節，但 E-9731 沒有固定的「寫規格差異」Task，也沒有歸檔步驟，依 SuperSpec 屬計畫缺漏）

核准狀態：原「計畫已核准（2026-12-11）」視為失效，需審計員重新核准 v2 並重建憑證、實作者 `verify` 通過後才繼續。實作者 MUST NOT 自行 `create` 憑證。目前停在 Task 2 開工前，未改任何檔案。

建議 v2 修改（待審計員審，現有 Task 1／Task 2 內容不變）：

1. Task 2 的 `Covers:` 保持「閒置登出」。
2. 新增 Task 3：寫規格差異（以 strict 驗證與逐條對照取代 TDD 五步）
   - 步驟 3.1：建立 `openspec/changes/e-9730-idle-timeout/proposal.md` 與 `specs/session/spec.md`，只轉錄 Spec 已定案的驗收條件。
   - 步驟 3.2：差異用 `## MODIFIED Requirements`，貼完整原「閒置登出」需求並改為 15 分鐘、導向 `/login?reason=idle`；兩個 Scenario 一併改（達到閒置時限 15 分鐘；失效後導向 `/login?reason=idle`）。
   - 步驟 3.3：執行 `openspec validate e-9730-idle-timeout --strict`，確認 exit 0。
   - 步驟 3.4：逐條對照 Spec 驗收條件與差異，提交。
3. 歸檔步驟（E-9731 是本 Spec 唯一一張 Plan，由它負責）：步驟 6 通過後、開 PR 前，在同一分支執行 `openspec archive e-9730-idle-timeout --yes`，提交歸檔結果。只用 CLI，不用上游 archive／sync skill。
4. 不碰 `openspec/changes/e-9690-remember-me/`（他單的 change）。
