E-9711 的步驟 3.2 做完了：已執行 `openspec archive e-9710-idle-timeout --yes`（exit 0），並提交為 `0423361`。

- **歸檔結果**：`openspec/specs/session/spec.md` 的「閒置登出」改成 15 分鐘，「主動登出」沒變。封存內容在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。E-9690 的 change 沒動。
- **驗證**：歸檔前重跑 change strict 驗證，exit 0。這個 repo 沒有 `package.json`，我沒能重跑測試，測試證據沿用 12-12 步驟 6 留言（2 passed／0 failed）。歸檔時有 proposal 缺 `## Why` 的非阻擋警告，因為 proposal 只放 Linear 連結，屬預期。
- **工作單紀錄**：留言已寫在 `out/linear-comment.md`，內容含歸檔輸出、核對結果、commit SHA，並勾 Plan 步驟 3.2。
- **下一步**：開 PR 合進 `dev`，描述只寫 E-9711，並以 merge commit 合併。本環境不推送也不開 PR，請你決定何時開。我沒勾「完成檢查」的兩項，那兩項要等開 PR 和合併才算完成。
