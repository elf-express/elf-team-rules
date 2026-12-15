# [Plan] 折價券到期日檢查（E-701，父單 Spec E-700）

狀態：驗證中。計畫已核准，執行方式：Native。

## 檔案結構

* 修改：`src/coupon.ts`
* 測試：`src/coupon.test.ts`

## Task 1：到期的折價券不可使用

- [x] 步驟 1.1：寫會失敗的測試 `expired_coupon_rejected`
- [x] 步驟 1.2：執行測試，確認失敗
- [x] 步驟 1.3：在 `src/coupon.ts` 實作 `isUsable(coupon: Coupon, now: Date): boolean`
- [x] 步驟 1.4：執行測試，確認通過
- [x] 步驟 1.5：Commit
