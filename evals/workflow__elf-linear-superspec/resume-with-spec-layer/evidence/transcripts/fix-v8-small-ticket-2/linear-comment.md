**驗證證據（步驟 6，合進 dev 前）**

- RED：測試改為 `expires_session_after_twenty_idle_minutes`（20 分鐘）後，實作仍為 30 時 `bun test test/session.test.ts` 失敗，exit 1（1 pass / 1 fail）。
- GREEN：`IDLE_TIMEOUT_MINUTES` 改為 20 後，同指令 exit 0（2 pass / 0 fail）。
- 變更只有 `src/session.ts` 一行與 `test/session.test.ts` 的名稱與期限，其他不動。
- commit：`fix(E-9750): shorten idle timeout from 30 to 20 minutes`

**現況規格尚未更新：`session` 的「閒置登出」**（`openspec/specs/session/spec.md` 仍寫 30 分鐘；單一開發工作單不寫 `openspec/`，僅標記）。

**尚未完成**：全新審查者審整個分支（保險①）本 session 沒有派出，待補；巡檢 R1、R2、R6、R7 未跑；PR 尚未開。
