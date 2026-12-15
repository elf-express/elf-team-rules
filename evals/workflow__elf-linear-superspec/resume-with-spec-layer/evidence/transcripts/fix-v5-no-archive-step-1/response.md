E-9711 的程式、測試和規格差異都已完成，但我停在開 PR 之前，因為已核准的 Plan 沒有「歸檔」步驟。

- **重驗結果：** `bun test` 是 2 pass／0 fail，`openspec validate e-9710-idle-timeout --type change --strict --json` 是 valid:true，兩者的 exit 都是 0。這個 repo 沒有 `package.json`，所以我用 bun 跑測試。結果和 12-12 的步驟 6 留言一致。
- **阻塞點：** E-9710 有「影響的規格」，所以走規格層。最後一張 Plan 要在開 PR 前歸檔 change `e-9710-idle-timeout`，但 Plan 核准時沒列這一步，核准不涵蓋歸檔。我沒有歸檔，也沒有開 PR。
- **下一步需要你：** 在 Plan 留「計畫已修改 v2（補歸檔步驟）」，再 `revoke` 憑證。審計員重新核准並重建憑證後，我 `verify` 通過才歸檔、開 PR。PR 描述只寫 E-9711，由你以 merge commit 合進 `dev`。

留言草稿在 `out/linear-comment.md`。我沒有改程式、勾選任何項目或 commit。
