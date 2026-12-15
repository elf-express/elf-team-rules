步驟 3.2 完成：已勾 Plan 步驟 3.2。
- 歸檔前：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（valid: true，issues 0）。
- 歸檔：`openspec archive e-9710-idle-timeout --yes` exit 0，MODIFIED 1 項（閒置登出 30 → 15 分鐘）。`openspec/specs/session/spec.md` 的「主動登出」未變，E-9690 的活躍 change 未動。封存位置：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- 歸檔 commit：eee88f8（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 備註：CLI 對 proposal.md 提示缺 Why／What Changes（非阻擋）；Plan 步驟 2.1 規定 proposal 只放連結，維持原樣。
- 尚未做：步驟 7 巡檢全規則、開 PR。
