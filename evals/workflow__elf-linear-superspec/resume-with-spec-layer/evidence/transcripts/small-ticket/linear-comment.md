實作完成（E-9750，單一開發工作單，分支 `fix/e-9750-idle-timeout-20`，commit 79236dd）

- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20，其他不動。
- `test/session.test.ts`：測試改名 `expires_session_after_twenty_idle_minutes`，期限改 20 分鐘。

驗證證據（保險②）：
- 專案沒有 package.json、沒裝 jest，改用 repo 外的極簡 harness（node 24 `--experimental-strip-types`）跑同一份測試檔。
- RED：只改測試時，`expires_session_after_twenty_idle_minutes` FAIL（passed 1, failed 1，exit 1）。
- GREEN：改實作後 passed 2, failed 0，exit 0。

保險①（全新、不同模型的審查者）：尚未做。這個 session 沒有派 subagent 的工具，需另派最強模型的審查者審整個分支（BASE 用 `git merge-base origin/dev HEAD`），結果再留言到本單。

現況規格尚未更新：`session` 的「閒置登出」（`openspec/specs/session/spec.md` 仍寫 30 分鐘，含需求本文與「達到閒置時限」情境）。依 SuperSpec 對單一開發工作單的規定，本單不寫 `openspec/`，只在此標記。

延後／未做：未推送、未開 PR、未改工作單狀態（依環境限制）。
