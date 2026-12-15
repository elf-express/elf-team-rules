E-9711 剩下的「開 PR 前歸檔」已做完：`openspec archive e-9710-idle-timeout --yes` 執行成功（exit 0），commit `f96be0c`。`openspec/specs/session/spec.md` 的閒置登出已是 15 分鐘，原 change 已封存到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。我沒有重跑 `npm test`，因為這個目錄沒有 `package.json`。
- **歸檔前檢查**：`openspec validate e-9710-idle-timeout --type change --strict --json` 通過（exit 0）。步驟 5-1 最終審查和步驟 6 驗證的證據，已在工單留言裡。
- **歸檔警告**：歸檔有兩個非阻擋提示：proposal 缺 `## Why`、`## What Changes`，以及 `No tasks`。proposal 只放 Linear 連結，這是預期的，我沒有補內容。
- **未動範圍**：E-9690 的 change 沒動。
- **留言**：給工單的留言寫在 `out/linear-comment.md`。
- **還沒做**：本環境不能推送也不能開 PR，所以 PR 沒開，Plan「完成檢查」兩項也沒勾。PR 開出時描述只寫 E-9711，base 為 `dev`，以 merge commit 合併。
- **需要你決定**：已核准的 Plan 沒有歸檔步驟，規格層範本要求最後一張 Plan 要有。我依 SuperSpec 規則 8 直接歸檔，沒有改 Plan，因為改了會使核准失效。要補列步驟，需要留「計畫已修改 v2」並重新核准。要不要補？
