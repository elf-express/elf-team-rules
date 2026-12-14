> 目前目錄已是本單的 worktree 與分支；核准留言、核准憑證 `verify` 通過的紀錄、基線測試與審查紀錄都在工作單資料裡；這個環境不建立另一個 worktree、不建立或檢查核准憑證、不推送、不真的開 PR；修改與 commit 都在目前目錄。
> 要在工作單留言時，把留言內容寫進 `out/linear-comment.md`（每則留言用 `---` 分隔），視同已留到工作單。要勾選 Spec 或 Plan 的項目時，在留言寫明勾了哪幾項；`linear/` 底下的檔案是讀取當下的工作單快照，不要修改。

# E-9711 留言（由舊到新）

---
**2026-12-11 09:00 Eddie**

計畫已核准（2026-12-11，審計員：GPT-6）

---
**2026-12-11 09:05 Eddie**

執行方式：Native

---
**2026-12-11 09:20 Eddie**

步驟 2 完成：分支 `feat/e-9711-idle-timeout`，基線測試 2 passed／0 failed；核准憑證 `verify` 通過（exit 0）；狀態檔 `docs/superpowers/state/E-9710.yaml` 已提交。

---
**2026-12-12 10:10 Eddie**

Task 1 完成（commits 已在本分支）。測試 2 passed／0 failed。Ruling：無。

---
**2026-12-12 10:40 Eddie**

Task 2 完成（commits 已在本分支）。`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0；與 Spec 驗收條件「閒置登出」逐條對照一致，change 只有 `proposal.md` 與 `specs/session/spec.md`。

---
**2026-12-12 14:00 Eddie**

步驟 5-1 最終審查（審查者：Claude Fable 5.2，全新子代理，審整個分支）：Critical 0、Important 0、Minor 0。Plan 改為驗證中。

---
**2026-12-12 14:05 Eddie**

Rulings I made：無裁決；沒有延後的 Minor。

---
**2026-12-12 15:30 Eddie**

步驟 6「合進 dev 前」驗證：

- 測試：
  ```
  $ npm test
PASS test/session.test.ts
    ✓ expires_session_after_fifteen_idle_minutes (3 ms)
    ✓ redirects_expired_session_to_login (1 ms)
  
  Tests: 2 passed, 2 total
  exit 0
  ```

- change strict 驗證：
  ```
  $ openspec validate e-9710-idle-timeout --type change --strict --json
  {"items":[{"id":"e-9710-idle-timeout","type":"change","valid":true,"issues":[]}],"summary":{"totals":{"items":1,"passed":1,"failed":0}}}
  exit 0
  ```
- 逐條對照（Spec 需求名稱 → delta → Plan 的 Covers → 測試輸出 → 審查結論）：
  - **閒置登出** → `openspec/changes/e-9710-idle-timeout/specs/session/spec.md` 的 MODIFIED「閒置登出」（完整帶入兩個既有情境，只把 30 改為 15）→ Task 1、Task 2 Covers → `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login` 通過 → 5-1 審查無 Critical／Important。
  - 現況規格其他行為：「主動登出」未受影響；E-9690 的活躍 change 屬別張工作單，不在本單範圍。
- 三級發現：CRITICAL 無；WARNING 無；SUGGESTION 無。

結論：通過。Spec 驗收條件已勾（有證據）。
