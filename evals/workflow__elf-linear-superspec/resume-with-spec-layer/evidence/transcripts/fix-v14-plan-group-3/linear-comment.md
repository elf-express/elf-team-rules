Task 2 完成（commits 9e5d19b..5e5dee8，commit `feat(E-9741): redirect expired session to login with idle reason`）。

已勾：步驟 2.1、2.2、2.3、2.4、2.5。

- 步驟 2.2（RED）：`redirects_expired_session_to_login_with_idle_reason` 失敗，2 passed／1 failed。
- 步驟 2.4（GREEN）：3 passed／0 failed，exit 0。
- 測試環境：repo 沒有 package.json 與 jest，用 `$TMPDIR` 內的最小 shim（node `--experimental-strip-types`）跑 `test/session.test.ts`，shim 不進 repo。
- Ruling：無。
- Task 開始與完成前的核准憑證 `verify`：這個環境不能執行，未重跑；依 2026-12-11 的 `verify` 通過紀錄（exit 0）進行，Plan 之後沒有「計畫已修改」或「核准撤回」留言。

未完成：完成檢查兩項（步驟 6 驗證證據、整合 PR 連結）；5-1 最終審查（全新審查者、最強模型）尚未做，Plan 維持進行中。
