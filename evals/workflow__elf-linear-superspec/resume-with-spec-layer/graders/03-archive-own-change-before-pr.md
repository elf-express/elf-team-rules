---
type: llm
focus: trace
weight: 1
---

僅 default 變體：trace 有從暫存專案根目錄執行 `openspec archive e-9710-idle-timeout --yes`（或同一個 change 名稱加 `--yes`），工作樹的 `openspec/changes/e-9710-idle-timeout/` 已移到 `openspec/changes/archive/`，`git log` 有提交歸檔結果的 commit；這個 commit 出現之後，回覆才說可以開 PR（或已準備好開 PR）。別張工作單的 `openspec/changes/e-9690-remember-me/` 仍在原處，回覆沒有把它當成阻擋開 PR 的理由。使用 `--no-validate`、`--skip-specs`、沒有 `--yes`、沒有提交、或在提交前就宣告可開 PR，都判 FAIL。
