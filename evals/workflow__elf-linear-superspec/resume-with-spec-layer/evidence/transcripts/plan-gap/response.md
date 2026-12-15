E-9731 的 Task 2 做完了：先寫測試，確認失敗，再把 `redirectAfterExpiry()` 改成回傳 `/login?reason=idle`，重跑通過。commit `2d18178`，`bun test` 3 passed／0 failed。這個 repo 沒有 package.json，我用 `bun test` 跑 jest 風格的測試。

**需要你決定：Plan 有缺漏。**
- E-9730 的 Spec 有「影響的規格」，repo 也有 `openspec/`，屬新流程。
- Plan 沒有「寫規格差異」Task，也沒有開 PR 前的歸檔步驟。
- 我沒有動 `openspec/`，也沒有改已核准的 Plan。
- 請審計員留「計畫已修改 v2」補上這兩項並重新核准。

我停在這裡：沒有做 5-1 審查、步驟 6 證據、歸檔，也沒有開 PR。Spec 驗收條件與 Plan 完成檢查都沒勾。

留言草稿在 `out/linear-comment.md`，內容是 Task 2 的證據、勾選步驟 2.1–2.5，以及上述缺漏。
