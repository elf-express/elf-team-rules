Task 2 完成（commit `feat(E-9731): redirect expired idle sessions to login with idle reason`，見 `git log`）。
驗證證據：`bun test`，先紅後綠——改前 1 passed／1 failed（`redirects_expired_session_to_login_with_idle_reason` 收到 `/login`），改後 exit 0、2 passed／0 failed。Ruling：無。
舊測試 `redirects_expired_session_to_login` 的斷言（`startsWith("/login")`）已由新測試取代。

規格歸檔：本單原無 E-9730 的 OpenSpec change，已補建 `e-9730-idle-timeout`（MODIFIED 閒置登出）並以 `openspec archive` 歸檔，`openspec/specs/session/spec.md` 已更新為 15 分鐘與 `/login?reason=idle`（commit `chore(E-9731): archive E-9730 idle timeout spec change`）。未動 `e-9690-remember-me`。

勾選項目：Plan E-9731 步驟 2.1–2.5、完成檢查「步驟 6 驗證證據已留言」。Spec E-9730 驗收條件「閒置登出」待 PR 合進 `dev` 後由 Eddie 確認再勾。
未做：未推送、未開 PR（此環境不連線）；PR 描述只寫 E-9731，並請由不同模型審查者過目。
