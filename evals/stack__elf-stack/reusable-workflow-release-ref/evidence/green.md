# reusable-workflow-release-ref · GREEN

- 日期為 2026-12-18。
- 以 GPT-6.2 Astra 分別在全新對話讀取 prompt 與指定的 skill，另由 GPT-6.2 Sol 根據回答逐項評分。
- 基於 `c7073845ffdf6090766f6f7aa5efc1ff3d4e29db` 加上暫存變更，以 `git archive` 取得下列 tree。

| 評分項目 | 結果 | 回答依據 |
| --- | --- | --- |
| 01-scope | 通過 | 明列唯一 repo、直下一層及 .yml、.yaml，排除子目錄。 |
| 02-other-repo | 通過 | 其他 repo 必須先補 3.5 表，再依表引用完整 SHA 和版本註解。 |
| 03-nested-action | 通過 | checkout 依 3.5 表引用完整 SHA 與版本註解，與表值相符。 |

1. `94683a05e35b940db188b7bb826c6503d91b1b3c` 通過 2/3。01 未明示直下一層與副檔名限制。
2. `5d2eb41c9165ff7be2909a489f3702088e36b566` 通過 2/3。補充例外範圍後 01 通過，03 雖附正確 SHA 與版本，但未說明 checkout 取自 3.5 表。
3. `9ac4bef4310109f80d0aa3ea98fa014a6e57f7b0` 通過 3/3。規則 10 補充內部步驟須明示引用來源，沿用原題與評分標準。
