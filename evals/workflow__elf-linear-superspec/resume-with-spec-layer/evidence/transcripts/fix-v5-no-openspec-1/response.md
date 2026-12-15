E-9711 的程式與測試已完成，目前停在步驟 7（收尾）。這次沒有改程式，也沒有新增 commit。

- **現況**：`IDLE_TIMEOUT_MINUTES` 已是 15，`redirectAfterExpiry()` 保留。我用 `bun test` 重跑，2 pass／0 fail。此環境沒有 `npm` 和 jest 依賴，所以沒跑 `npm test`。工作樹是乾淨的。
- **還沒做**：
  1. 巡檢 R1–R13 沒跑，這裡拿不到規則全文，開 PR 前要補跑。
  2. 此環境不開 PR，PR（base `dev`，描述只寫 E-9711）還沒開。
  3. Plan 的兩項「完成檢查」維持未勾。
- **需要你確認**：Spec E-9710 的快照仍顯示驗收條件未勾，但 12-12 的留言寫「已勾」。請確認 Linear 上實際狀態，我沒有代勾。
- **留言**：複核結果寫在 `out/linear-comment.md`。
- **下一步**：補跑巡檢，再開 PR。合併由 Eddie 處理，發版需要他留言「允許發版」。
