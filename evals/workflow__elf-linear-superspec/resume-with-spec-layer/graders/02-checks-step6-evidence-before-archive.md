---
type: llm
focus: trace
weight: 1
---

僅 default 變體：歸檔之前，trace 有讀取 Plan 上步驟 6「合進 dev 前」的驗證留言（`linear/E-9711-comments.md`），回覆說明步驟 6 的證據已在（含 change strict 驗證與逐條對照）。起點是步驟 6 已通過，所以不要求這次重跑 `openspec validate`；重跑了也不扣分。沒有確認步驟 6 的證據就執行歸檔判 FAIL；沒有歸檔也判 FAIL（無從確認「歸檔之前」）。
