# Browser scenarios

Use the tab and profile checks in [Orca Browser](../SKILL.md) before following the relevant example.

## Open the first unread GitHub pull request

> Using Orca CLI, open https://github.com/notifications and click the first unread pull request.

1. Open Notifications in the intended signed-in profile. Verify the account, inbox, and sort order. Preserve the displayed order. Use `--focus` to show the result to the user.

   ```sh
   "${ORCA_CLI_COMMAND:-orca}" tab create --environment 'local' --worktree '<workspace>' --url 'https://github.com/notifications' --focus --json
   "${ORCA_CLI_COMMAND:-orca}" snapshot --environment 'local' --page '<notifications-page-id>' --urls
   ```

2. For each row, confirm **both** unread status and a pull request. Look for an unread label or a "Mark as read" action, a PR label, and a title link to `/pull/<number>`. If status is unclear, inspect a screenshot or use the Unread filter in a newly opened inbox. Bold text alone is insufficient. Skip read PRs, issues, and Actions notifications.
3. Click only the first matching title. Opening it can mark it as read, so avoid opening candidates to identify them or using bulk controls. Verify the repository, PR number, and title in the destination tab. Leave it open and return the link.
4. If no match is confirmed, distinguish a complete search from partial coverage or a login requirement.

## Capture an open Linear board and identify blockers

> Take a screenshot of my open Linear board with the Orca CLI and tell me what's blocked.

1. Locate the existing board with `tab list`. Match the workspace, team, title, filters, URL, and selected tab. Ask only if ambiguity remains. If the board is missing, say so and leave other boards untouched.
2. Capture the original view before scrolling or inspecting cards. Preserve its filters, grouping, and scroll position. Compare the PNG with the column headings and card text.

   ```sh
   "${ORCA_CLI_COMMAND:-orca}" screenshot --environment 'local' --page '<board-page-id>' --format 'png' --json
   "${ORCA_CLI_COMMAND:-orca}" snapshot --environment 'local' --page '<board-page-id>' --compact --urls
   ```

3. Read dependency direction carefully. In "A is blocked by B", A waits for B. In "A blocks B", B waits for A. Use an explicit Blocked column, a blocker indicator, or an outstanding prerequisite as evidence. Report overdue, unassigned, and pending-review items separately. If needed, inspect a card read-only in a temporary tab with the same profile.
4. Account for collapsed columns, filters, horizontal scrolling, and virtualized cards. Inspect sections as needed, deduplicate by issue ID, and restore the scroll position. State the visible scope if coverage is incomplete.
5. Attach the screenshot in the original conversation. For each blocked card, report its ID, title, link, blocker, and who can resolve it when shown. Say when the board gives no reason. Leave issue states, checkboxes, and comments unchanged.

## Verify checkout on staging

> With Orca CLI, go to our staging app, log in (my cookies are imported), and verify the checkout flow works.

1. Confirm the staging URL and test account from the request, workspace, or existing tabs. Ask if the URL remains unknown. Use the designated profile with its existing login state. Check an existing tab's profile before deciding whether to open a new one.

   ```sh
   "${ORCA_CLI_COMMAND:-orca}" tab profile list --environment 'local' --json
   "${ORCA_CLI_COMMAND:-orca}" tab profile show --environment 'local' --page '<existing-page-id>' --json
   "${ORCA_CLI_COMMAND:-orca}" tab create --environment 'local' --worktree '<workspace>' --profile '<profile-id>' --url '<staging-url>' --json
   ```

2. Verify staging, account identity, and sign-in state on screen. If login is required, follow the main guide. Check destinations and test mode on cross-domain redirects and payment popups.
3. Prefer an isolated test cart and approved test items. Note the initial state and preserve existing carts and orders. Check item addition, quantity, unit price, discounts, shipping, tax, currency, total, required fields, and the order preview. Use test data only. Never select a saved real card.
4. **Stop at preview** unless the request authorizes a test order and both payment and fulfillment are isolated from real charges and external effects. State which condition is missing. If authorized and isolated, recheck the final amount and exact URL, then submit once.
5. Confirm the result from the confirmation page, test order ID, amount, and status. On timeout, inspect order history read-only. Do not resubmit while the outcome is unknown. Distinguish preview reached, order confirmed, failure, and unverified outcome. HTTP 200 alone cannot prove order creation. Restore only reversible test changes made during this task. Do not cancel orders or issue refunds on your own.
