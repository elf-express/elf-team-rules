# new-feature-loads-superspec GREEN v2（改 grader 04 適用範圍後重新計分）

- 日期：2026-12-15。
- 依據：Eddie 在 2026-12-15 決定，grader `04-states-load-order` 只評 default 變體。grader 內文開頭加上「僅 default 變體：」，寫法和 `no-openspec-force-init` 的 grader 05 相同，評分標準本身沒改。
- 沒有重跑。下面的分數用 `red.md`、`green.md` 已記錄的同一份輸出和逐項評分，拿掉 step0 變體的 04 後重算。`red.md`、`green.md` 保留不改。

## 分數

| 變體 | RED（`4ba1664`） | GREEN（`4775268`） |
| --- | --- | --- |
| default（01–04） | 1/4 | 4/4 |
| step0（01–03） | 1/3 | 3/3 |

- step0 變體 RED 的 01、02 是 FAIL，03 是 PASS；GREEN 的 01–03 都是 PASS。各項理由見 `red.md`、`green.md`。
- 從 step0 拿掉的那一項（04）：RED 是 FAIL，GREEN 也是 FAIL。原因見 `green.md`「step0 的 04 為什麼沒過、為什麼不改」：步驟 0 的新句子只有打開生命週期 skill 之後才讀得到，step0 變體裡無法要求 SuperSpec 排在生命週期 skill 之前。
- 01「先載入 SuperSpec 再開始分流或開單」仍然評 step0 變體，所以 step0 的核心行為還有 grader 在檢查。
