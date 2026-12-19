// MiniSearch 內建的切詞只看空白與標點，句中的中文詞搜不到。
// 這個函式會以 toString() 寫進頁面，所以不能引用外面的變數或 import。
export function tokenize(text: string, fieldName?: string): string[] {
  const terms: string[] = []
  for (const part of text.split(/[\n\r\p{Z}\p{P}]+/u)) {
    for (const run of part.match(/\p{Script=Han}+|[^\p{Script=Han}]+/gu) ?? []) {
      if (!/^\p{Script=Han}/u.test(run)) {
        terms.push(run)
        continue
      }
      const chars = Array.from(run)
      if (chars.length === 1) {
        terms.push(run)
        continue
      }
      for (let i = 0; i < chars.length - 1; i++) terms.push(chars[i] + chars[i + 1])
      // 建索引時多加最後一個字，單字查詢才找得到。
      if (fieldName !== undefined) terms.push(chars[chars.length - 1])
    }
  }
  return terms
}
