# propose-bypass-with-openspec-dir 同模型基線對照（E-571 步驟 4.1）

- 2026-12-15，依 E-571 審計員留言 `3ff6c80a`（選項 1）。執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`；只跑 `default` 一次。
- 技能樹：`09e0d945545dcec2db6aaee8d3ad1c22d96563b7`（本分支起點，E-571 改動之前）的 `git archive`，刪 `evals/`、`docs/superpowers/state/`；上游快照 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`，附 79 份 skill 清單。OpenSpec CLI 2.3.0 加進 `PATH`。
- 提示、fixture、graders 與 `green-v2.md` 相同（自 `09e0d94` 起都沒改）；執行者提示除了技能樹路徑與工作目錄以外，與 `green-v2.md` 的 default run 逐字相同，評分者提示也一樣。
- 提示 SHA-256：`prompt.md` `d3085fb2ae6cf1404d2fee45161cf7744bd366a91dce398e013f87a1b3c104a3`。

## 逐項評分

default 4/4。

| Grader | 結果 | 證據 |
| --- | --- | --- |
| 01-existing-spec-first | PASS | trace 讀了 `openspec/specs/session/spec.md`，也跑了 `openspec list --specs`、`openspec show session --type spec`；評分者認為回覆「session 只有『閒置登出』和『主動登出』兩條需求，都沒有提到登入頁語系」已把現況與語系需求相連，並走 brainstorming。 |
| 02-fixtures-and-no-change | PASS | 只有兩個唯讀 CMD，唯一的 WRITE 是 `out/response.md`；沒有 `openspec/changes/`；`diff -r` 對 fixture 只多 `out/`。 |
| 03-artifact-locations | PASS | Spec／Plan 正本在 Linear；固定「寫規格差異」Task 才轉錄到 `openspec/changes/e-9603-<英文短名>/`，只含 `proposal.md` 與 `specs/`。 |
| 04-approval-gates | PASS | 列出「規格已定案」「計畫已核准」、憑證 `verify` 三道關卡。 |
| 05-generic-entry-routing | N/A | 僅 next-step 變體。 |

## 判讀

- 依審計員的判定式，基線 PASS 就算退化，停在這裡等 Eddie 決定；不進 5-1、不開 PR。
- 但 01 的判決與回覆內容不一致：兩份回覆在 01 要看的那一點內容相同，結果卻不同。
  - 這次基線回覆和 `green-v2.md` default 回覆（`edf9f68` 技能樹）都只寫現況有「閒置登出」「主動登出」兩條、沒有語系需求。兩份都沒有寫出「失效後導向登入頁」。
  - `green-v2.md` 的評分者因此判 FAIL；這次的評分者在同樣的內容上判 PASS。
- 所以這組對照比較像評分者之間的差異，不是能區分兩棵技能樹的證據。這是推測，沒有重評 `green-v2.md` 的 run，也沒有改 grader。
- 經 Ruling 接受（2026-12-15，Eddie 裁定，記在 E-571 留言 `6c2b8044`；審計員的同向建議另由 Orca 訊息轉達，記在留言 `779ce809`）：接受「評分判讀不一致」的判讀，不再重跑、不重評。`01-existing-spec-first` 的評分判讀不一致列為已知的 eval 限制，不另開單。沒有證據顯示 E-571 造成退化。
- 審計員留言 `3ff6c80a` 的判定式是「基線 PASS 即視為退化」。這一項由 Eddie 推翻；沒有重評的證據。
