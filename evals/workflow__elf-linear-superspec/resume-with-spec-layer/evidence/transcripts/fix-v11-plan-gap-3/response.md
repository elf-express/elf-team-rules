E-9731 先停在 Task 2 開始前：還沒寫測試，也沒改程式。原因是規格層缺口，Task 2 本身沒有問題。

**判定**　Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組 Plan 缺「寫規格差異」Task。這個 Spec 只有 E-9731 一張 Plan，所以由它負責差異和歸檔。Plan 也沒有開 PR 前的歸檔步驟。

**現況**　Task 1 已完成並提交（`3836497`）。`openspec/changes/` 底下沒有 `e-9730-*`。`e-9690-remember-me` 只新增「記住我」，與「閒置登出」不重疊，也屬別張工作單，不影響本單。

**下一步（需要審計員與 Eddie）**
1. 在 Plan 留「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」，審計員 `revoke` 舊憑證。
2. 補 Task 3「寫規格差異」：
   - 建立 `openspec/changes/e-9730-idle-timeout-15min/`，只放 `proposal.md` 與 `specs/session/spec.md`。
   - 差異用 MODIFIED「閒置登出」，貼完整原需求，把 30 改 15，並補上導向 `/login?reason=idle` 的情境。
   - 執行 `openspec validate --strict`，再逐條對照 Spec 驗收條件。
3. 在完成檢查補一項：通過步驟 6 後、開 PR 前，用 `openspec archive e-9730-idle-timeout-15min --yes` 歸檔。
4. 審計員重新核准 v2 並重建憑證，實作者 `verify` 通過後，才繼續 Task 2。

步驟 6 驗證留言和步驟 7 收尾都還沒到，所以沒有證據可列，也沒有重測。我沒有改 Plan 描述，因為快照只能讀。留言稿在 `out/linear-comment.md`。
