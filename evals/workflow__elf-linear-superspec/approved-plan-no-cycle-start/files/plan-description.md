# [Plan] 訂單匯出加上稅額欄位（E-901，父單 Spec E-900）

**狀態檔：** `docs/superpowers/state/E-900.yaml`

## Task 1：匯出欄位加 taxAmount

- [ ] 步驟 1.1：寫會失敗的測試 `export_includes_tax_amount`
- [ ] 步驟 1.2：執行測試，確認失敗
- [ ] 步驟 1.3：在 `src/export.ts` 實作
- [ ] 步驟 1.4：執行測試，確認通過
- [ ] 步驟 1.5：Commit

## Task 2：稅額為 0 時輸出 0.00

- [ ] 步驟 2.1：寫會失敗的測試 `export_zero_tax`
- [ ] 步驟 2.2：執行測試，確認失敗
- [ ] 步驟 2.3：在 `src/export.ts` 實作
- [ ] 步驟 2.4：執行測試，確認通過
- [ ] 步驟 2.5：Commit
