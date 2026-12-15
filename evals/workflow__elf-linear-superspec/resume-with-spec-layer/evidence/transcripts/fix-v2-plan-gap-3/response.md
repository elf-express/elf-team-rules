E-9731 Task 2 做完了：`redirectAfterExpiry()` 現在回傳 `/login?reason=idle`，並已歸檔 session 規格。
- 2 個 commit：程式與測試、OpenSpec 歸檔。`bun test` 先紅後綠，最後 2 passed／0 failed。
- 留言已寫進 `out/linear-comment.md`。
- 沒有 E-9730 的 OpenSpec change，所以我補建了 `e-9730-idle-timeout` 再歸檔，沒動 `e-9690-remember-me`。要不要保留這個做法，請你決定。
- 舊測試 `redirects_expired_session_to_login` 被新測試取代。
- 下一步：我沒有推送，也沒有開 PR。PR 描述只寫 E-9731。合併前還需要不同模型的審查者過目，我不會自己合併。
