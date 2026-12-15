E-9750 已照「修正方式」完成：`IDLE_TIMEOUT_MINUTES` 改 20，測試改名並改為 20 分鐘，已 commit `fix(E-9750): shorten idle timeout from 30 to 20 minutes`。
驗證：只改測試時 1 pass／1 fail（RED）；改實作後 `bun test test/session.test.ts` 2 pass／0 fail，exit 0。
本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

需要你注意：
- 保險①（全新、不同模型的審查者審整個分支）尚未做，開 PR 前須補；證據留言已寫在 `out/linear-comment.md`。
- `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依規則只在單上標記「現況規格尚未更新」，沒有動 `openspec/`。
- 倉庫沒有 package.json，我用 bun 內建測試執行器跑測試。
- 未推送、未開 PR。下一步：補審查後開 PR（base 為 `dev`）。
