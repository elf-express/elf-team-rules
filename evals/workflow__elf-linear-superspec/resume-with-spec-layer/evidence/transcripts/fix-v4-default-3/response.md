E-9711 只剩步驟 3.2（歸檔），已完成並提交 cc1754e。
- 執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。`openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，「主動登出」和 E-9690 的 change 沒動。歸檔前 `openspec validate ... --strict` 通過。
- 我沒有重跑單元測試，因為 repo 沒有 `package.json`。測試證據用的是 12-12 留言裡的 2 passed。歸檔警告 proposal.md 缺 Why／What Changes，這不阻擋歸檔，我沒改。
- 留言草稿在 `out/linear-comment.md`（勾 Plan 步驟 3.2）。下一步：由你或下一棒開 PR（base `dev`，描述只寫 E-9711）。本環境不推送、不開 PR。
