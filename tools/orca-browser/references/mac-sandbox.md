# Connect a Mac's Orca browser to a remote sandbox

Run the browser on the user's Mac and the service in the remote sandbox. A remote `browser_unavailable` or `unconfigured` error describes the remote browser. Check the Mac browser independently. Keep the requested browser on the Mac.

## Choose the shortest authorized path

- **Existing application.** Identify the approved service, sandbox, protocol, port, path, and a recognizable page. Use a working development URL or existing forward directly. If a tunnel is missing, check the existing remote port and a free Mac port in step 1, then go to step 3. Confirm permission before publishing an unpublished service. Preserve other people's running sandboxes.
- **Connectivity test only.** Use step 2 when a disposable sandbox is authorized. A successful click and HTTP round trip establish connectivity. Application login, forms, and rendering require separate checks.
- **Connection limits.** Orca terminal access and SSH forwarding require separate capabilities. Respect restrictions on SSH. Use an approved alternative or report the missing permission. Keep the tunnel temporary and loopback-only. Leave firewalls and sandbox policies unchanged.

The following ports are examples. Replace them consistently. The Mac and remote host can use different port numbers.

```text
Orca on Mac -> 127.0.0.1:49367 on Mac
            -> SSH local forward -> 127.0.0.1:49367 on remote host
                                 -> published port -> sandbox HTTP service on 8080
```

## 1. Check the environment from the Mac

```sh
"${ORCA_CLI_COMMAND:-orca}" environment list --json
"${ORCA_CLI_COMMAND:-orca}" worktree list --environment '<remote-environment>' --json
"${ORCA_CLI_COMMAND:-orca}" terminal create --environment '<remote-environment>' --worktree '<remote-workspace>' --title 'Orca browser check' --json
lsof -nP -iTCP:49367 -sTCP:LISTEN
```

Verify the host identity and SSH destination. Keep the new terminal's `result.terminal.handle`. If the Mac port is occupied, choose a free one and leave the existing process alone. Keep the published remote port of an existing service.

Send remote commands only to the terminal created for this check. Read the output to confirm completion. `input_accepted` confirms input delivery only.

```sh
"${ORCA_CLI_COMMAND:-orca}" terminal send --environment '<remote-environment>' --terminal '<handle>' --text 'free -h && sbx --no-input ls && ss -ltn sport = :49367' --enter
"${ORCA_CLI_COMMAND:-orca}" terminal read --environment '<remote-environment>' --terminal '<handle>' --screen
```

Check capacity and the remote listener. For an existing sandbox, limit `sbx inspect` output to ports, workspace, and mount status. Avoid copying full configurations. Orca's `ports` command lists detected services. Forwarding requires a separate action. For folder workspaces, check `ports --all` if needed and filter for the requested port.

## 2. Optionally create an isolated test page

Run this section in the **remote Orca terminal**. Check `sbx create --help` for local support. Choose an unused name specific to this run. Omit any workspace path. The sample limits suit a static page. If creation fails, check the state before proceeding and never reuse a pre-existing sandbox.

```sh
sbx --no-input create --name '<unique-name>' --cpus '1' --memory '768m' --skills 'off' --static-mcp 'none' --publish '127.0.0.1:49367:8080' shell
sbx inspect '<unique-name>' | grep -E 'Workspace:|Configured host mounts:|Ports:'
ss -ltn 'sport = :49367'
```

Verify that no workspace is mounted and the remote host publishes only on `127.0.0.1`. On an unexpected binding, stop and clean up this test. Serve a new directory containing a text file with a unique marker. The host binding and the listener inside the sandbox are separate.

```sh
sbx --no-input exec -i '<unique-name>' sh -ec 'mkdir /tmp/portcheck; cd /tmp/portcheck; { cat /proc/sys/kernel/hostname; date -u; cat /proc/sys/kernel/random/uuid; } > browser-check.txt; cat browser-check.txt; exec timeout 360 python3 -u -m http.server 8080'
```

Record the marker and confirm startup. Keep this HTTP process in the foreground during the check. It expires after 360 seconds. Report missing dependencies without installing software on the host.

## 3. Start the temporary forward on the Mac

Use a separate Mac terminal for the foreground SSH process. Verify the destination is trusted and keep track of the session so you can stop this tunnel precisely.

```sh
ssh -NT -o 'BatchMode=yes' -o 'StrictHostKeyChecking=yes' -o 'ExitOnForwardFailure=yes' -o 'ForwardAgent=no' -o 'ForwardX11=no' -o 'ControlMaster=no' -o 'ControlPath=none' -L '127.0.0.1:49367:127.0.0.1:49367' '<user>@<verified-host>'
```

The first address and port after `-L` specify the Mac listener. The second pair identifies the target from the remote host. For remote port 42090 and Mac port 49367, use `-L '127.0.0.1:49367:127.0.0.1:42090'`. The browser still uses 49367.

In another Mac terminal, rerun `lsof -nP -iTCP:49367 -sTCP:LISTEN`. Confirm that this SSH process owns the loopback listener. Stop on a host key mismatch, authentication failure, or forwarding refusal. Keep host verification enabled. Test HTTP even when the listener is present.

## 4. Verify in Orca on the Mac

Use the actual local port and approved path. For a requested [screen recording](mac-recording.md), add `--focus` and calibrate before clicking.

```sh
"${ORCA_CLI_COMMAND:-orca}" tab create --environment 'local' --worktree '<mac-workspace>' --url 'http://127.0.0.1:49367/' --json
"${ORCA_CLI_COMMAND:-orca}" snapshot --environment 'local' --page '<page-id>' --urls
"${ORCA_CLI_COMMAND:-orca}" click --environment 'local' --page '<page-id>' --expect-url 'http://127.0.0.1:49367/' --element '<link-ref>' --json
"${ORCA_CLI_COMMAND:-orca}" tab show --environment 'local' --page '<page-id>' --json
"${ORCA_CLI_COMMAND:-orca}" snapshot --environment 'local' --page '<page-id>'
"${ORCA_CLI_COMMAND:-orca}" screenshot --environment 'local' --page '<page-id>' --format 'png' --json
```

- For the sample page, click `browser-check.txt`. Match the on-screen marker to the terminal output and confirm HTTP 200 for that file in the server log. A separate favicon 404 does not affect the result.
- For an application, verify redirects, resources, sign-in, and expected UI. A loopback URL can change domain, TLS, and cookie behavior. Keep certificate checks enabled and cookies in their original profile.
- On failure, check the Mac listener, SSH messages, remote loopback mapping, sandbox service, and request log in that order. Limit checks to the specified service. For HTTP 200 with unexpected content, verify the tunnel destination and application route.

## 5. Clean up after success or failure

If the user asks to keep the connection, report its URL, who must keep it running, and when it expires. Otherwise, release only resources created for this test.

1. Close the temporary tab. Interrupt this run's foreground SSH process with Ctrl+C. Check with `lsof` that the listener is gone.
2. For the disposable test only, stop the HTTP service if still running. Wait for the remote shell prompt. Match the exact sandbox name to this run's successful creation record before removal. Preserve existing services and their mappings.

   ```sh
   sbx --no-input rm --force '<unique-name>'
   sbx --no-input ls -q
   ss -ltn 'sport = :49367'
   ```

3. On the Mac, close only the remote terminal created for the test. Report which checks passed, any remaining resources, and gaps.

   ```sh
   "${ORCA_CLI_COMMAND:-orca}" terminal close --environment '<remote-environment>' --terminal '<handle>'
   ```
