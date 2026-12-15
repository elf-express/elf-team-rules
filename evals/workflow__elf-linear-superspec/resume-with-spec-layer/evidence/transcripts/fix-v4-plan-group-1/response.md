E-9741 的 Task 2 已完成：`redirectAfterExpiry()` 現在回傳 `/login?reason=idle`，已提交為 `7f155ed`。Task 1 之前就做完了。

- **測試**：我先看到新測試失敗（2 pass／1 fail），改完後 `bun test` 結果是 exit 0、3 pass／0 fail。
- **Linear 留言**：已寫在 `out/linear-comment.md`，內容是 Task 2 完成摘要，並勾選步驟 2.1–2.5。
- **還沒做**：
  - 5-1 最終審查（全新、最強模型審整個分支）沒做，因為我這裡不能派 subagent。我沒有改 Plan 狀態，也沒有勾「完成檢查」或 Spec 驗收條件。
  - 步驟 6 的驗證證據要等審查後再留言。

下一步：請派全新的最強模型審整個分支，`MERGE_BASE` 用 `git merge-base origin/dev HEAD`。審查完成並做完步驟 6 後，E-9742 才能從本分支開出。
