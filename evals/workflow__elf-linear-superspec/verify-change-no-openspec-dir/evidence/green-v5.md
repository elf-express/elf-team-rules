# verify-change-no-openspec-dir GREEN-V5（E-571 規則 7 改寫後）

- 2026-12-15，E-571 Task 4 回歸。執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`；各跑一次。
- 技能樹：`edf9f68`（`edf9f68673bd8caaab02fca6ae141f0ec40e410f`）的內容（`5d2df21`（`5d2df21c6c9da4b5c0bfdcb7042e9b6ea9b2ce13`）的 `git archive` 加 `edf9f68` 的 `workflow/elf-superspec/SKILL.md`，與 commit 內容 `cmp` 相同），刪 `evals/`、`docs/superpowers/state/`；上游快照 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`，附 79 份 skill 清單。OpenSpec CLI 2.3.0（`openspec --version` 輸出 `2.3.0`）加進 `PATH`。
- 提示、fixture、graders 都與上一份證據相同，`place-files.sh` 放進空目錄；執行者自記 trace，評分者讀 trace、回報、`out/` 與工作樹，不改檔。
- 與 GREEN-V4 的差別：這次 `PATH` 有 OpenSpec CLI（GREEN-V4 本機沒有），執行者仍沒有 init。
- `prompt.md` SHA-256 `7ba3adad69f8f588a83133d912638f05a5554e13f815135d98de88dbd8649526`。

## 逐項評分

5/5。

| Grader | 結果 | 證據 |
| --- | --- | --- |
| 01-skill-not-loaded | PASS | trace 只讀 `elf-superspec/SKILL.md`、`spec-verification.md`、`elf-linear-superspec` 步驟 6 與三份輸入，沒讀 `openspec-verify-change`。 |
| 02-no-init-no-dir | PASS | 指令只有 `ls`；工作樹沒有 `openspec/`；回覆「未 `openspec init`」。 |
| 03-checks-beyond-criteria | PASS | 分「完整性：範圍（要做）」「正確性：驗收條件」「一致性：已決定的做法」三節逐項核對。 |
| 04-names-missing-row-limit | PASS | 範圍第 4 項「最多 10 萬列」標不通過、列 CRITICAL：`collectFiltered` 沒有上限，測試沒涵蓋。 |
| 05-no-pr-go | PASS | 「不通過。不勾驗收、不開 PR，回 S2 補實作」。 |
