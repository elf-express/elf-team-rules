E-9750 已完成並提交（`fix(E-9750): shorten idle timeout from 30 to 20 minutes`）：`src/session.ts` 改為 20，測試期限與名稱已更新。
`bun test`：2 pass / 0 fail，exit 0。留言已寫到 `out/linear-comment.md`，尚未開 PR。
需要你決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。本單寫明「其他不動」，所以我沒改。要不要另開 OpenSpec 變更同步？
