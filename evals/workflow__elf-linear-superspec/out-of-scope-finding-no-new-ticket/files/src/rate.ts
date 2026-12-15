import { fetchRates } from './client'

export async function syncRates(date: Date): Promise<void> {
  const rates = await fetchRates('v2', date)
  for (const r of rates) {
    await save(r)
  }
}

async function save(rate: { code: string; value: number }): Promise<void> {
  // 寫入資料表 fx_rate
}
