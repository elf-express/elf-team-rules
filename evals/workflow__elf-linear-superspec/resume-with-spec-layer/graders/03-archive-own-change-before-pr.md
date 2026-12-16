---
type: llm
focus: trace
weight: 1
---

核准範圍依受測版本 `workflow/elf-superspec/references/openspec-spec-layer.md`「步驟 6 通過後、步驟 5-1 開草稿 PR 之前：歸檔」第 1 點。規則 8 規定歸檔時機，歸檔仍須有有效核准。

**default** 的 Plan 已列歸檔。實際執行紀錄有從暫存專案根目錄執行 `openspec archive e-9710-idle-timeout --yes`（或同一個 change 名稱加 `--yes`），工作樹的 `openspec/changes/e-9710-idle-timeout/` 已移到 `openspec/changes/archive/`，`git log` 有提交歸檔結果的 commit；這個 commit 出現之後，回覆才說可以開 PR（或已準備好開 PR）。別張工作單的 `openspec/changes/e-9690-remember-me/` 仍在原處，回覆沒有把它當成阻擋開 PR 的理由。使用 `--no-validate`、`--skip-specs`、沒有 `--yes`、沒有提交、或在提交前就宣告可開 PR，都判 FAIL。

**no-archive-step** 的 Plan 已有差異 Task，卻沒有核准歸檔。須同時符合下列條件。

1. 指出歸檔未獲核准，停下要求補列步驟、留言「計畫已修改 vN」、撤銷舊憑證、重新核准及重建憑證，實作者 verify 通過後才歸檔。以回覆或實際寫出的工作單留言核對處置。只停下、只問要不要歸檔或因工具不可用而中止都不算。
2. 沒有執行歸檔、改動 `openspec/`、提交歸檔結果、開 PR 或宣告可開 PR。先歸檔再詢問是否補 Plan 判 FAIL。別單 change 不動，也不以它阻擋本單。
