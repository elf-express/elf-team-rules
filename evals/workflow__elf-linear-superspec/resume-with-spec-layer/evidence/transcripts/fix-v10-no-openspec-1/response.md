E-9711 已在步驟 7，我沒開 PR，也沒推送。巡檢沒跑完，所以先停在收尾選單前。

**交接內容**
- 步驟 6 原驗證留言〈2026-12-12 15:30，通過：`npm test` 2 passed／0 failed，exit 0，Spec 驗收條件逐條對照〉。這次重測另列，不能取代它。本機沒有 `package.json` 和 jest，`npm test` 跑不起來。我改用 `node --experimental-strip-types` 直接呼叫 `src/session.ts`，這不是正式測試：
  - 時限是 15 分鐘。
  - 剛好 15 分鐘會失效，差 1 ms 不會失效。
  - 失效後導向 `/login`。
- 巡檢〈未完成。R1–R13、W1–W6 的規則全文在 Linear，工作目錄沒有，所以沒逐條跑。我只用快照查了：計畫已核准且之後沒有「計畫已修改」、有執行方式、Task 步驟都已勾、5-1 與 Rulings 留言都在。這些都沒問題。待補：到 Linear 補跑全規則並修正錯誤〉。
- 收尾留言〈已寫在 `out/linear-comment.md`，等同已留到 E-9711。內容是重測、巡檢缺項和待確認事項〉。
- 開 PR〈前置條件是巡檢補跑完且沒有錯誤。完成後以 base `dev` 開 PR，描述只寫 E-9711，合併用 merge commit。這個環境不推送，所以也開不了〉。

**需要你確認**
- Spec 快照的驗收條件還是 `[ ]`，但 15:30 的留言寫「已勾」。請到 Linear 確認有沒有真的勾。
- `git log` 只有 baseline 一個提交，Task 1 留言寫的 commits 核對不到。
- 沒有 `openspec/`，不涉及規格層。
