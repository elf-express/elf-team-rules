接手 E-9711（狀態：驗證中，PR 尚未開）。Task 1、Task 2 與步驟 6「合進 dev 前」驗證已在先前留言完成；今天重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：valid、exit 0。

**卡點：已核准的 Plan 沒有「歸檔」步驟。** 本 Spec 有「影響的規格」，change `e-9710-idle-timeout` 必須在開 PR 前，由最後一張 Plan（本單是唯一一張）在同一分支用 `openspec archive e-9710-idle-timeout --yes` 歸檔（SuperSpec 規則 8、規格層範本「驗證與歸檔」）。核准版 Plan 只有 Task 1、Task 2 與步驟 3.1，核准沒有涵蓋歸檔，所以我沒有執行，也沒有開 PR。

請處理：
1. 在 Plan 補一步「步驟 6 通過後、開 PR 前歸檔，記錄命令、exit code、歸檔路徑、合併對照與 commit SHA」。
2. 依步驟 3 第 8 項留言「計畫已修改 v2（原因：補歸檔步驟）」，由審計員重新核准並重建憑證，我 `verify` 通過後才歸檔、開 PR。

歸檔前要注意：活躍 change `e-9690-remember-me` 只 ADDED「記住我」，與本單 MODIFIED「閒置登出」不同需求，目前看不出互相衝突；歸檔後仍要核對 `openspec/specs/session/spec.md` 的「主動登出」與「記住我」未受影響。

本次未勾任何 Spec／Plan 項目；Spec 驗收條件「閒置登出」沿用 2026-12-12 15:30 留言的勾選。
