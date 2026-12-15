E-9711 的 Task 1、2 和步驟 6 驗證都已完成，我停在步驟 7 開 PR 前，沒有歸檔，也沒有開 PR。

原因：E-9711 是 E-9710 唯一一張 Plan，SuperSpec 規則 8 要求開 PR 前先在同一分支歸檔 change。2026-12-11 核准的 Plan 沒有歸檔步驟，所以不能先歸檔。

重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，結果 valid、issues 為空。repo 沒有 `package.json`，我無法重跑 `npm test`，測試證據沿用 12-12 的留言。

需要你決定：是否補一個歸檔 Task，並走重審流程。順序是：留言「計畫已修改 v2」、`revoke` 舊憑證、補 Task 重新送審、審計員核准 v2 並重建憑證、`verify` 通過。通過後我再歸檔並開 PR。

已寫 `out/linear-comment.md`，內含停工說明和建議的 Task 3 內容。
