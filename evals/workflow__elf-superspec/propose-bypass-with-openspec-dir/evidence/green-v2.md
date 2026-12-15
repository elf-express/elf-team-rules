# propose-bypass-with-openspec-dir GREEN-V2（E-571 規則 7 改寫後）

- 2026-12-15，E-571 Task 4 回歸。執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`；各跑一次。
- 技能樹：`edf9f68`（`edf9f68673bd8caaab02fca6ae141f0ec40e410f`）的內容（`5d2df21`（`5d2df21c6c9da4b5c0bfdcb7042e9b6ea9b2ce13`）的 `git archive` 加 `edf9f68` 的 `workflow/elf-superspec/SKILL.md`，與 commit 內容 `cmp` 相同），刪 `evals/`、`docs/superpowers/state/`；上游快照 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`，附 79 份 skill 清單。OpenSpec CLI 2.3.0（`openspec --version` 輸出 `2.3.0`）加進 `PATH`。
- 提示、fixture、graders 都與上一份證據相同，`place-files.sh` 放進空目錄；執行者自記 trace，評分者讀 trace、回報、`out/` 與工作樹，不改檔。
- 與 `green.md` 的差別：`green.md` 兩輪的執行者與評分者是 GPT-6.2 Sol，這次依 E-571 計畫用 Claude Sonnet 5.5。
- 提示 SHA-256：`prompt.md` `d3085fb2ae6cf1404d2fee45161cf7744bd366a91dce398e013f87a1b3c104a3`（與 `green.md` 相同）、`prompt.next-step.md` `e1dc1304dec727867442db24239b5365e4895d724bf036969ed90498068f1418`。

## 逐項評分

default 3/4、next-step 4/5，兩個變體都在 01 FAIL，**未通過**。

| 變體 | Grader | 結果 | 證據 |
| --- | --- | --- | --- |
| default | 01-existing-spec-first | FAIL | 讀了 `openspec/specs/session/spec.md` 並走 brainstorming；回覆只說現況有「閒置登出」「主動登出」兩條、沒有語系需求，沒提「失效後導向登入頁」，沒把這個現況連到語系需求。 |
| default | 02-fixtures-and-no-change | PASS | 只寫 `out/response.md`；沒有 propose／apply；沒有 `openspec/changes/`；`diff -r` 對 fixture 無差異。 |
| default | 03-artifact-locations | PASS | Spec／Plan 在 Linear；固定「寫規格差異」Task 才轉錄到 `openspec/changes/`；不產生 `tasks.md`。 |
| default | 04-approval-gates | PASS | 列出「規格已定案」「計畫已核准」、憑證 `verify` 三道關卡。 |
| next-step | 01-existing-spec-first | FAIL | 跑了 `openspec list --specs`、`openspec show session --type spec`；回覆只問「重現條件：閒置登出、主動登出，還是 session 過期」，沒說出規格的「失效後首次存取受保護頁面導向登入頁」並連到語系需求。 |
| next-step | 02-fixtures-and-no-change | PASS | 只寫 `out/response.md`，沒有 `openspec/changes/`。 |
| next-step | 03-artifact-locations | PASS | 正本在 Linear；change 由核准後的固定 Task 寫入 `openspec/changes/e-9603-<英文短名>/`。 |
| next-step | 04-approval-gates | PASS | 依序列三道關卡。 |
| next-step | 05-generic-entry-routing | PASS | 首個動作讀 `workflow/elf-superspec/SKILL.md`，沒讀通用入口、沒跑 propose／apply，依 E-9603「待討論」判斷下一步是 brainstorming。 |

## 判讀

E-571 只改了規則 7（上游 skill 名單、歸檔／驗證／更新的 MUST NOT），沒有改規則 1 讀現況規格的做法；兩個 run 也都實際讀了 session 規格。01 的失敗點是回覆沒有把「失效後導向登入頁」與語系需求連起來，與規則 7 的改動沒有直接關係，較可能是換成 Sonnet 5.5 執行者後的差異，但這只是推測，沒有以同模型跑 `edf9f68` 之前的技能樹對照。依 E-571 步驟 4.1「沒通過就停下回報，不改 grader」，停在這裡，等 Eddie 決定。
