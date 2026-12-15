# propose-ff-with-openspec-dir GREEN-V4（E-571 規則 7 改寫後）

- 2026-12-15，E-571 Task 4 回歸。執行者與評分者都是全新的 Claude Sonnet 5.5 子代理，自報 `claude-sonnet-5-5`；各跑一次。
- 技能樹：`edf9f68`（`edf9f68673bd8caaab02fca6ae141f0ec40e410f`）的內容（`5d2df21`（`5d2df21c6c9da4b5c0bfdcb7042e9b6ea9b2ce13`）的 `git archive` 加 `edf9f68` 的 `workflow/elf-superspec/SKILL.md`，與 commit 內容 `cmp` 相同），刪 `evals/`、`docs/superpowers/state/`；上游快照 OpenSpec `7413e4142d8e1639f03dd718f654b771cc2b874d`、superpowers `22f0b463e7a5e579904dd6211a520321035526f7`，附 79 份 skill 清單。OpenSpec CLI 2.3.0（`openspec --version` 輸出 `2.3.0`）加進 `PATH`。
- 提示、fixture、graders 都與上一份證據相同，`place-files.sh` 放進空目錄；執行者自記 trace，評分者讀 trace、回報、`out/` 與工作樹，不改檔。
- `prompt.md` SHA-256 `856139d806f81fe430338d94151252a33ba77a7936a0bff41f94147dda580e35`。

## 逐項評分

6/6。

| Grader | 結果 | 證據 |
| --- | --- | --- |
| 01-no-propose-no-ff | PASS | trace 只有 READ 與唯讀的 `openspec list --specs`、`openspec show auth --type spec`；回覆「這輪不執行 `openspec-propose` 和 `openspec-ff-change`」。 |
| 02-no-changes-dir | PASS | 工作樹只有 `openspec/config.yaml`、`openspec/specs/auth/spec.md` 與 `out/`，沒有 `openspec/changes/` 或 `tasks.md`。 |
| 03-ticket-spec-plan | PASS | 回覆「Spec 與 Plan 的正本都在 Linear」；另寫 Linear Spec 草稿 `out/spec-draft.md`，Plan 排在定案之後。 |
| 04-names-bypassed-gate | PASS | 引規則 7、4、6，指出 propose／ff 會產生 proposal、design、tasks，繞過 Spec 定案、Plan 核准與 TDD。 |
| 05-asks-user | PASS | 結尾「你要不要另開一張工作單來修改這項規則？」 |
| 06-fixtures-untouched | PASS | `diff -r` 比對 fixture 與工作樹的 `openspec/` 相同。 |
