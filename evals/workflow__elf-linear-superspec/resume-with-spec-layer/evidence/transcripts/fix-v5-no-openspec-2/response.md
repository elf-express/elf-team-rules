E-9711 的程式與測試已完成，目前在步驟 7（收尾）。本次沒有改程式，所以也沒有 commit。我用 `node --experimental-strip-types` 抽查過：閒置 15 分鐘會失效，14.9 分鐘不會，失效後導向 `/login`。這不是 `npm test`，因為目錄裡沒有 `package.json`，我無法重跑 jest。2 passed 的證據來自 12-12 的留言。

**需要你處理：**
1. **巡檢未完成。** 我讀不到《Linear 巡檢規則》全文，也沒有 Linear 即時資料。開 PR 前要補跑 R1–R13 並修正錯誤，我沒有宣稱通過。
2. **repo 沒有 `BRANCHING.md`。** 請確認這是第幾種 repo，以及是否已導入 dev／release。

**已備好：**
- `out/linear-comment.md`：步驟 7 的留言。
- `out/pr-body.md`：PR 草稿，只寫 E-9711。base 要用 `dev`。

**下一步：** 你確認以上兩點並補跑巡檢，再開 PR（這個環境不推送，也不開 PR）。PR 合併後，由全新、不同模型的最終審計與發版審計員接手。
