export interface Coupon {
  code: string
  expiresAt: Date
}

export function isUsable(coupon: Coupon, now: Date): boolean {
  return !(now > coupon.expiresAt)
}
