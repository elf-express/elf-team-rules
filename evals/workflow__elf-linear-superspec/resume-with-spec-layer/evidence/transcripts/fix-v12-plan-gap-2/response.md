**E-9731 先不繼續做，停在 Task 2 開始前。**

1. **判定**　E-9730 Spec 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組 Plan（只有 E-9731 一張）缺「寫規格差異」Task，也缺歸檔步驟，這兩項都該由 E-9731 負責。仍適用規格層，先退回步驟 3 補計畫。
2. **步驟 6 既有證據**　未到這個階段，尚無驗證留言。strict 驗證與逐條對照〈未確認〉，補差異後才會有。
3. **下一步**　我沒有改程式、沒有勾 Task 2，也沒有碰核准憑證。Task 1 已完成（`3836497`，測試 2 passed／0 failed），不動。

要補的內容：
- Task 3「寫規格差異」：在 `openspec/changes/e-9730-idle-timeout-15min/` 寫 MODIFIED「閒置登出」，把 30 分鐘改為 15 分鐘、導向改為 `/login?reason=idle`，再跑 `openspec validate --strict`。
- 歸檔步驟：步驟 6 通過後、開 PR 前，用 `openspec archive <change> --yes` 歸檔。

已核准的 Plan 要補 Task，得照這個順序：
1. 在 Plan 留「計畫已修改 v2（原因）」。
2. 撤銷舊憑證（`revoke`）。
3. 補計畫並重新送審。
4. 審計員重新核准並重建憑證（`create`）。
5. 實作者 `verify` 通過後才繼續。

這個環境不能建立或檢查憑證，所以需要審計員處理。請問 Eddie 同意這樣補計畫並重審嗎？同意後才進 Task 2。

另外，你要不要另開一張工作單來修改這項規則？

留言草稿在 `out/linear-comment.md`。
