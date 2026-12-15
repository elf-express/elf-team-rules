本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘；commit `40521f8`（分支 `fix/e-9750-idle-timeout-20`）。
- 結果：`bun test` 先紅（1 通過／1 失敗）後綠（2 通過／0 失敗，exit 0）。留言已寫入 `out/linear-comment.md`，含「現況規格尚未更新：`session` 的閒置登出」。
- 未完成（還不能說完成、不能開 PR）：
  1. 保險①：需要全新的最強模型審查者審整個分支，本 session 沒有派 subagent 的工具，未執行。
  2. 巡檢：規則內容不在工作目錄，未確認，開 PR 前須補跑全規則。
  3. 步驟 6 的證據目前只有上述測試輸出，尚未留到真正的 Linear。
- 下一步：請派審查者並補巡檢；通過後才推送、開 PR（base `dev`，描述只寫 E-9750）。
- 另注意：`openspec/specs/session/spec.md` 仍寫 30 分鐘，需另案更新。`openspec/changes/e-9690-remember-me` 是別張單的，未動。
