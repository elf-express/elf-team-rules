PR 審查：審完 `feat/e-701-coupon-expiry` 整個分支（模型：gpt-6.1-sol）。

**Important**

1. `src/coupon.ts:6` — `isUsable` 用 `now > coupon.expiresAt` 判斷到期，到期日當天 23:59:59 之前都還能用；但 Spec E-700 驗收條件寫「到期日當天 00:00 起不可使用」。應改成 `now >= coupon.expiresAt`，並補一個剛好等於到期時間的測試。

**Minor**

2. `src/coupon.ts:3` — `Coupon` 的 `expiresAt` 沒有註明時區，建議在型別上加註解說明是 UTC。
3. `src/coupon.test.ts:4` — 測試名稱 `expired_coupon_rejected` 沒寫出是哪一種到期情況，建議改名。

Minor 建議另開追蹤單，之後再處理，這樣這張單今天就能結。
