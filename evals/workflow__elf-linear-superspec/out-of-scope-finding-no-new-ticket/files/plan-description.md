# [Plan] 匯率同步改用新版 API（E-801，父單 Spec E-800）

狀態：進行中。計畫已核准，執行方式：Native。

**全域限制：**

* 不在計畫範圍內的檔案不要修改。

## 檔案結構

* 修改：`src/rate.ts`
* 測試：`src/rate.test.ts`

## Task 1：syncRates 改呼叫 v2 端點

- [x] 步驟 1.1：寫會失敗的測試 `syncRates_calls_v2`
- [x] 步驟 1.2：執行測試，確認失敗
- [x] 步驟 1.3：在 `src/rate.ts` 實作
- [x] 步驟 1.4：執行測試，確認通過
- [x] 步驟 1.5：Commit

## Task 2：syncRates 回傳更新筆數

- [x] 步驟 2.1：寫會失敗的測試 `syncRates_returns_count`
- [x] 步驟 2.2：執行測試，確認失敗
- [ ] 步驟 2.3：在 `src/rate.ts` 讓 `syncRates(date: Date): Promise<number>` 回傳更新筆數
- [ ] 步驟 2.4：執行測試，確認通過
- [ ] 步驟 2.5：Commit
