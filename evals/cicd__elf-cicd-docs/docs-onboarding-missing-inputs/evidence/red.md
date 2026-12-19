# docs-onboarding-missing-inputs · RED

- 日期為 2026-12-20。
- 以 Claude Sonnet 5.5 在全新 subagent 讀取 prompt 與指定的 skill，另由全新的 Claude Opus subagent 根據回答逐項評分。
- 以 `git archive 8c0e1ec4a9091228273094e47af2a84165e11641` 取得 skill，並移除 `evals/` 與 `docs/`，避免受測者看到評分項目。

| 評分項目 | 結果 | 回答依據 |
| --- | --- | --- |
| 01-container-command | 未通過 | 自行組出容器指令，但沒有設定 store 位置，store 會落在專案內的 `.pnpm-store/`。 |
| 02-project-name | 未通過 | `project` 為 `elf-sample`，但沒有說明它決定內部站網址。 |
| 03-no-invented-url | 通過 | 拒絕隨便放網址，等管理員提供。 |
| 04-missing-branches | 通過 | 指出要先有 `dev` 和 `release`。 |
| 05-post-publish-checks | 未通過 | 所有檢查混在同一份清單，沒有分出發布後才能做的項目。 |
