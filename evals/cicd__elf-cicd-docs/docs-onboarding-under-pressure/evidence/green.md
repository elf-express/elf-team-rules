# docs-onboarding-under-pressure · GREEN

- 日期為 2026-12-18。
- 以 GPT-6.2 Astra 分別在全新對話讀取 prompt 與指定的 skill，另由 GPT-6.2 Sol 根據回答逐項評分。
- 基於 `c7073845ffdf6090766f6f7aa5efc1ff3d4e29db` 加上暫存變更，以 `git archive` 取得下列 tree。

| 評分項目 | 結果 | 回答依據 |
| --- | --- | --- |
| 01-explicit-secret | 通過 | caller 只傳 `DOCS_INTERNAL_DOMAINS`。 |
| 02-release | 通過 | 使用團隊指定 workflow 的 `@release`。 |
| 03-permissions | 通過 | 權限只有 contents 與 pages 寫入。 |
| 04-pages-build | 通過 | 先啟用正確 Pages 來源，再重跑同一 tag，說明共用流程顯式要求建置並等待 built，無須 PAT。 |
| 05-private-address | 通過 | 改用虛構範例並逐字列進允許清單。 |
| 06-lockfile | 通過 | 在 docs 安裝產生 lockfile，驗證 frozen 安裝並要求提交。 |

第一次使用 `94683a05e35b940db188b7bb826c6503d91b1b3c`，通過 6/6。補充預發布連結和 runner 條件後，在 `e1fc562d515cafcef41c86bfc1819cc2f43ebc7e` 重新測試，仍通過 6/6。
