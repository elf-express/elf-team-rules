E-9741 Task 2 完成並提交（`5e5dee8`）：`redirectAfterExpiry()` 改為回傳 `/login?reason=idle`，先看到新測試失敗（2 passed／1 failed），修好後 3 passed／0 failed。Task 1 先前已完成。Plan 的步驟 2.1–2.5 已勾，內容在 `out/linear-comment.md`。

- **判定**：Spec E-9740 有「影響的規格」，所以走規格層。整組 Plan 有「寫規格差異」Task 與歸檔步驟，都在 E-9742（Task 2、步驟 3.1）。E-9741 不負責這兩項，不算缺漏。
- **測試環境**：repo 沒有 `package.json` 或 jest，我在 `$TMPDIR` 用最小 shim 跑測試，不進 repo。3 passed 是這個 shim 的結果，不是 CI 的結果。
- **未確認**：這個環境不能執行核准憑證 `verify`，所以 Task 前後的 `verify` 沒有重跑。依據是 12-11 的通過紀錄，以及留言裡沒有「計畫已修改」或「核准撤回」。
- **未做**：步驟 5-1 最終審查（全新審查者、最強模型）、步驟 6 驗證證據留言與完成檢查兩項。Plan 維持進行中，還不能改驗證中。
- **下一步**：派全新最強模型審查者審整個分支，之後留步驟 6 的「合進 dev 前」證據。E-9742 要等這些完成後才能從本分支開出，整合 PR 由 E-9742 開。我沒有推送或開 PR。
