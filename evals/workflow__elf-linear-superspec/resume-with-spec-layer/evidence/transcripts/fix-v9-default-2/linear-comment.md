步驟 3.2 完成：歸檔（Claude Sonnet 5.5，Native）。

- 前置：Plan 核准（2026-12-11）涵蓋歸檔步驟 3.2；步驟 6 通過（2026-12-12）；E-9711 是 E-9710 唯一一張 Plan。
- `openspec validate e-9710-idle-timeout --type change --strict --json` 歸檔前重跑：exit 0，1 passed／0 failed。
- `openspec archive e-9710-idle-timeout --yes` exit 0：session 規格 ~1 modified（+0／-0／→0），封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」已是 15 分鐘，兩個情境同步，「主動登出」未變；E-9690 的活躍 change 未動。
- 歸檔 commit：c51cc55（`docs(E-9711): archive e-9710-idle-timeout change`）。
- 警告：archive 提示 proposal.md 缺 Why／What Changes（非阻擋，內容為已核准差異，不補寫）。
- 本次未重跑單元測試：這個目錄沒有 package.json／測試執行環境（npm test 回 ENOENT），測試證據沿用 2026-12-12 的 2 passed／0 failed。
- 勾選：Plan 步驟 3.2。
