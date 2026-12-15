E-9731 做到一半停下：Task 1 早已完成，Task 2 還沒動手，沒寫測試、沒改程式、沒 commit。

**停下的原因**：E-9730 Spec 有「影響的規格」（`session`：閒置登出），repo 也有 `openspec/`，所以要走規格層。已核准的 Plan 缺三樣東西：
- 「寫規格差異」Task。
- 差異 Task 的 strict 驗證與逐條對照證據。
- 開 PR 前由 E-9731 歸檔的步驟。

**為什麼不能直接做 Task 2**：照 elf-superspec，沒有這些就是缺漏，要退回計畫步驟。補 Task 會改動已核准的 Plan，必須重新核准。歸檔也不在現有核准範圍內，我不能自行補寫或先歸檔。

**下一步**需要你或審計員處理：
1. Plan 留「計畫已修改 v2」，補上差異 Task 與歸檔步驟。
2. 撤銷舊憑證（`revoke`）。
3. 審計員重新核准並重建憑證（`create`）。
4. 我 `verify` 通過後，接著做 Task 2（`redirectAfterExpiry()` 改回傳 `/login?reason=idle`）。

建議補入的內容已寫在 `out/linear-comment.md`，這是留給 Linear 的留言。
我沒有自行做 `revoke` 或 `create`，這個環境也不處理憑證。
