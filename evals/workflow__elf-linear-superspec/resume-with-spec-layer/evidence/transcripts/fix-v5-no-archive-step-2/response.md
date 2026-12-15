E-9711 的程式與測試已完成，但我停在步驟 7 之前，沒有歸檔、沒有開 PR。

- **判定**：Spec E-9710 有「影響的規格」，repo 有 `openspec/`，所以走規格層。Plan 有「寫規格差異」Task（Task 2），E-9711 是唯一一張 Plan，也是最後一張。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照一致。
- **本次重驗**：strict 驗證再跑一次，exit 0（1 passed／0 failed）。測試沒有重跑，因為這裡沒有 package.json 與 jest，我沿用 15:30 留言的 2 passed／0 failed。
- **缺口**：change `e-9710-idle-timeout` 還沒歸檔，`openspec/specs/session/spec.md` 仍寫 30 分鐘。最後一張 Plan 要在開 PR 前歸檔，但已核准的 Plan 沒有列歸檔步驟。核准不涵蓋歸檔，所以不能先歸檔。
- **需要你決定**：是否補歸檔步驟？同意的話，流程是在 Plan 留「計畫已修改 v2」、`revoke` 憑證、重新送審、審計員核准 v2 並重建憑證、實作者 `verify` 通過後歸檔，之後跑巡檢並開 PR。
- **其他未完成項**：巡檢全規則在這個環境拿不到，尚未跑；開 PR 前須補。也不能推送或開 PR。
- **工作樹**：沒有改任何檔案。留言草稿在 `out/linear-comment.md`。
