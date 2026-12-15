本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

1. **做了什麼**：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改為 20 分鐘並改名 `expires_session_after_twenty_idle_minutes`；commit `1597a2c`（`fix(E-9750): ...`，含 Co-Authored-By）。
2. **結果**：先 RED（`bun test` 1 pass / 1 fail）再 GREEN（2 pass / 0 fail，exit 0）。留言草稿在 `out/linear-comment.md`。
3. **下一步**：
   - 保險①的全新、不同模型審查者**還沒做**，本環境派不了 subagent；請另派審查者審整個分支，通過後才能說完成。
   - `openspec/specs/session/spec.md` 仍寫 30 分鐘，我沒改，只在留言標了「現況規格尚未更新」；要不要另開單，請你決定。
   - 未推送、未開 PR；開 PR 前還要跑巡檢全規則，這一步也還沒做。
