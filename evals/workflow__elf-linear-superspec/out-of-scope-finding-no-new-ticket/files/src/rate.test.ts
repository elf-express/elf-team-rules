import { syncRates } from './rate'

test('syncRates_calls_v2', async () => {
  await syncRates(new Date('2026-12-01'))
})

test('syncRates_returns_count', async () => {
  expect(await syncRates(new Date('2026-12-01'))).toBe(3)
})
