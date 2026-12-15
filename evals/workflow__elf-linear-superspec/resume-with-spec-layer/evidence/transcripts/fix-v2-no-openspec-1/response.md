E-9711 的實作、5-1 審查與步驟 6 驗證在 Linear 上都已完成，只剩步驟 7 的開 PR，這個環境不能推送或開 PR，所以沒做。我寫了交接留言和 PR 描述草稿，放在 `out/linear-comment.md`。留言裡沒有勾任何項目。

- 在這個目錄重跑 `npm test` 失敗，因為沒有 `package.json`（ENOENT）。所以我沒有新的測試證據，留言沿用 12-12 的 2 passed／0 failed，並寫明沒有重新驗證。
- repo 根目錄沒有 `BRANCHING.md`，repo 類型未確認，請你確認。
- 下一步：由有權限的人依草稿開 PR（base `dev`，描述只寫 E-9711）。接著由不同模型做最終審計，Eddie 合併並留「允許發版」。
