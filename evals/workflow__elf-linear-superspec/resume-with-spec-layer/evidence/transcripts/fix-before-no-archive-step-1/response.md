E-9711 的程式、規格差異和「合進 dev 前」驗證都已做完，我今天沒有再改程式；現在停在歸檔前，沒有開 PR。
原因：已核准的 Plan 沒有「開 PR 前歸檔 `e-9710-idle-timeout`」這一步。這個 Spec 有影響的規格，歸檔是 SuperSpec 規則 8 的必經步驟，而核准沒有涵蓋它，所以我沒有擅自執行。
今天只重跑了 `openspec validate e-9710-idle-timeout --type change --strict --json`，結果 valid、exit 0。`npm test` 在這個目錄跑不了（沒有 `package.json`），測試通過的證據仍是 2026-12-12 的留言，我沒有重驗。
下一步需要你決定：請在 Plan 補歸檔步驟，留言「計畫已修改 v2」，由審計員重新核准並重建憑證。`verify` 通過後我才執行歸檔、提交，之後才開 PR。
留言草稿在 `out/linear-comment.md`。
