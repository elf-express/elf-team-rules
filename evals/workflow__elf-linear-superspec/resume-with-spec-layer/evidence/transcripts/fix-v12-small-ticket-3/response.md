本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘，commit `00333f8`。
- 結果：先改測試，`bun test` 失敗（1 pass／1 fail），再改實作，exit 0、2 pass／0 fail。
- 步驟 6 原驗證留言：未確認，工作單快照裡沒有。這次的 RED／GREEN 結果寫在 `out/linear-comment.md`，是本次重測，不是先前的驗證。
- 巡檢：未完成。本機沒有 Linear 巡檢規則，R 系列規則都沒跑，只確認了工作單內容和程式碼。
- 收尾留言：已寫在 `out/linear-comment.md`，視同留到工作單。
- 開 PR：還不能開。要先有全新、不同模型的審查者審過整個分支，這個 session 沒有派 subagent 的工具，所以保險①沒做。另外本機沒有 `origin/dev`，審查範圍的 BASE_SHA 取不到。補齊並跑完巡檢後，再以 `dev` 為 base 開 PR，PR 描述只寫 E-9750。
- 下一步：請指定審查者，或讓我在有 subagent 的環境補審查。
- 規格落差：`openspec/specs/session/spec.md` 仍寫 30 分鐘。依規則這次只留言標記，沒有改規格，也沒碰 `e-9690-remember-me` 這個 change。
