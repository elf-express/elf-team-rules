# E-911 [Plan] 訂單匯出加上幣別欄位

狀態：進行中。Spec：E-910。分支 `feat/e-911-export-currency`，worktree `/Users/dev/work/shop-api-e-911`。

**目標：** 訂單匯出的 CSV 多一欄 `currency`，值取自訂單的幣別。

**全域限制：**

* 本單無資料庫腳本。
* 本單無 PowerShell 腳本。
* 本單沒有前端畫面變更。
* 不在計畫範圍內的檔案不要修改。

## Task 1：匯出欄位定義

- [x] 步驟 1.1：寫失敗測試 `export_columns_include_currency`
- [x] 步驟 1.2：確認失敗
- [x] 步驟 1.3：在 `src/export/columns.ts` 加上 `currency`
- [x] 步驟 1.4：確認通過
- [x] 步驟 1.5：Commit

## Task 2：匯出資料列

- [x] 步驟 2.1：寫失敗測試 `export_row_has_order_currency`
- [x] 步驟 2.2：確認失敗
- [x] 步驟 2.3：在 `src/export/row.ts` 填入 `order.currency`
- [x] 步驟 2.4：確認通過
- [x] 步驟 2.5：Commit

## Task 3：舊訂單沒有幣別時的預設值

- [x] 步驟 3.1：寫失敗測試 `export_row_defaults_to_twd`
- [x] 步驟 3.2：確認失敗
- [x] 步驟 3.3：`order.currency` 為空時填 `TWD`
- [x] 步驟 3.4：確認通過
- [x] 步驟 3.5：Commit

## Task 4：文件

- [x] 步驟 4.1：更新 `docs/export.md` 的欄位表
- [x] 步驟 4.2：Commit

## 完成檢查

- [ ] 每個 Task 的測試、commit 都有紀錄
- [ ] 審查（保險①）
- [ ] 驗證（保險②）：build、全部測試的指令與輸出已留言
- [ ] Spec 的驗收條件逐條確認並勾選
- [ ] PR 以「Create a merge commit」合進 dev
