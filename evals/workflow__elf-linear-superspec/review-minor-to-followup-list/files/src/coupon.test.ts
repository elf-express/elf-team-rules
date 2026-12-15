import { isUsable } from './coupon'

const c = { code: 'A1', expiresAt: new Date('2026-12-31T00:00:00Z') }
test('expired_coupon_rejected', () => {
  expect(isUsable(c, new Date('2027-01-02T00:00:00Z'))).toBe(false)
})
