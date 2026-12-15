E-9731 我停在 Task 2 開始前，沒有寫測試、沒有改程式，也沒有新增 commit。

**為什麼停**
- 父 Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），repo 也有 `openspec/`，所以本單走規格層。
- 已核准的 E-9731 只有 Task 1（已完成）和 Task 2。它缺固定的「寫規格差異」Task，也缺歸檔步驟。E-9730 只有這一張 Plan，歸檔要由它負責。
- 依 SuperSpec 的規定，缺這兩項就不能繼續 Task 2，得退回步驟 3 補計畫。我也不能直接補，因為核准後改計畫要重新核准。

**需要你或審計員做的事（依序）**
1. 在 Plan 留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」。
2. 審計員撤銷舊憑證（`revoke`），補計畫並重新送審。
3. 審計員留言「計畫已核准 v2」並重建憑證，我 `verify` 通過後才做 Task 2。

我沒有留「計畫已修改 v2」，也沒有撤銷憑證。這兩步要在你確認後由對應角色做，這個環境也不處理憑證。

**補計畫建議**（已寫在 `out/linear-comment.md`）
- 新增 Task，在 `openspec/changes/e-9730-idle-timeout-15min/` 寫 MODIFIED「閒置登出」（15 分鐘、`/login?reason=idle`），並跑 `openspec validate --strict`。
- 在步驟 6 通過後、開 PR 前加歸檔步驟：`openspec archive e-9730-idle-timeout-15min --yes`。
- 每個 Task 補上 Covers。

**其他說明**
- 這次沒有勾任何 Plan 或 Spec 項目。步驟 6 還沒做，所以沒有 strict 驗證結果可引用。
- `openspec/changes/e-9690-remember-me` 是 E-9690 的進行中 change，我沒動它。它和本單都改 `session` 規格，歸檔時可能衝突，到時我會停下問你。
- repo 沒有 `BRANCHING.md`。這次不涉及分支操作，所以沒有判斷 repo 類型。

**下一步：** 請確認要不要照上面流程修改計畫。核准 v2 且 `verify` 通過後，我從 Task 2 接續。
