步驟 3.2 完成：歸檔（實作者，Claude Sonnet 5.5，本 session）。

- 前置：計畫已核准（2026-12-11）涵蓋步驟 3.2；步驟 6 驗證留言（2026-12-12 15:30）已有測試、strict、逐條對照。
- 歸檔前重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。
- `openspec archive e-9710-idle-timeout --yes` exit 0：session 1 modified（閒置登出 30→15），封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。proposal 缺 Why 為非阻擋警告。
- 核對：`openspec/specs/session/spec.md` 閒置登出為 15 分鐘，主動登出未變；E-9690 活躍 change 未動。
- commit：0b5f7cc

勾選：步驟 3.2。
