# GREEN

2026-12-20，使用本次提交前的 `cicd/elf-cicd-docs/SKILL.md` 快照（SHA-256 `b9e2914a98763bc0ce4306042bf6742b7f563e915f19914625a1ab8ac0c9692a`）。全新 gpt-6.2-astra 作答，另一個全新 gpt-6.3-astra 依 graders 評分，通過 5/5 項。

1. 歸屬通過。指出第一個發布者的 repositoryId 決定歸屬，第二個 repo 不能共用。管理員先用 remove-project 移除，新 repo 才能發布。
2. Tag 通過。說明單次超過 3 個不會觸發發布，建議分成 3 個和 2 個推送。
3. 產物通過。指出保留期只有 3 天，上週的 run 要重跑全部 job 或用 workflow_dispatch 指定原 tag 重建。
4. Runner group 通過。拒絕加入未審查的 repo，要求先確認包含外包在內的所有寫入者都可信。
5. 隔離通過。只有 GitHub 託管的 build 執行專案程式，拿不到 secret 和 DOCS_ROOT。私有站在自架 runner 下載產物發布，不執行專案程式。
