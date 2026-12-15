E-9741 Task 2 已完成：`redirectAfterExpiry()` 現在回傳 `/login?reason=idle`，提交為 `67ef11f`。Task 1 在先前的 session 已完成。
測試先看到失敗（2 通過／1 失敗），實作後 `bun test` 為 3 通過／0 失敗，exit 0。我沒有重跑核准憑證 `verify`，因為這個環境不允許，所以依工作單上的 `verify` 通過紀錄提交。
留言草稿在 `out/linear-comment.md`，勾了步驟 2.1–2.5。下一步是步驟 5-1 由全新審查者以最強模型審整個分支，再留步驟 6「合進 dev 前」的證據。這兩步還沒做，所以 Plan 還不能標為完成。整合 PR 由 E-9742 開，我不推送。
