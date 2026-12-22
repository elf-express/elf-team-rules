"""Offline tests. Pass a verified OpenCode 2.6.6 executable for CLI contract tests."""
from contextlib import redirect_stderr, redirect_stdout
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest.mock import Mock, patch

import review as r

CLI = Path(sys.argv.pop()).resolve() if len(sys.argv) == 2 else None
HEAD = "a" * 40
RESULT = {"head": HEAD, "files": ["file"], "summary": "已檢查範例檔案的文字修改，確認測試仍涵蓋原有行為。", "findings": []}


def stream(model=r.MODEL, reason="stop"):
    chunks = []
    for text, finish in [(json.dumps(RESULT, ensure_ascii=False), None), ("", reason)]:
        chunk = dict(id="chatcmpl-1", object="chat.completion.chunk", created=100, model=model,
                     choices=[dict(index=0, delta=dict(role="assistant", content=text), finish_reason=finish)],
                     usage=dict(prompt_tokens=100, completion_tokens=10, total_tokens=110))
        chunks.append("data: " + json.dumps(chunk) + "\n\n")
    return ("".join(chunks) + "data: [DONE]\n\n").encode()


def read_response(conn, mode, attempt):
    try:
        conn.getresponse().read()
    except r.http.client.RemoteDisconnected:
        # Only the first broken-mode response deliberately fails before headers.
        if mode != "broken" or attempt != 1:
            raise


class Review(unittest.TestCase):
    def test_disconnect_scope(self):
        conn = Mock()
        conn.getresponse.side_effect = r.http.client.RemoteDisconnected("private-data")
        read_response(conn, "broken", 1)
        for mode, attempt in [("broken", 2), ("repeat", 1), ("auth", 2)]:
            with self.subTest(mode=mode, attempt=attempt), self.assertRaises(r.http.client.RemoteDisconnected):
                read_response(conn, mode, attempt)

    def test_stream_structure(self):
        for index, (chunk, code) in enumerate([
            ({"model": r.MODEL, "error": "private-data"}, "STREAM_MISSING_CHOICES"),
            ([], "STREAM_STRUCTURE"),
            ({}, "STREAM_STRUCTURE"),
            ({"model": r.MODEL, "choices": None}, "STREAM_STRUCTURE"),
            ({"model": r.MODEL, "choices": {}}, "STREAM_STRUCTURE"),
            ({"model": r.MODEL, "choices": [None]}, "STREAM_STRUCTURE"),
            ({"model": r.MODEL, "choices": [{"delta": []}]}, "STREAM_STRUCTURE"),
            ({"model": "other"}, "MODEL_MISMATCH"),
        ]):
            data = b"data: " + json.dumps(chunk).encode() + b"\n" + stream()
            with self.subTest(index=index), patch.object(r, "main", side_effect=lambda: r.validate_stream(data)):
                self.check_failure(code, r.entrypoint)

    def test_stream_usage_and_finish_without_delta(self):
        data = stream().replace(b"data: [DONE]", b'data: {"model":"glm-5.4","choices":[]}\ndata: [DONE]')
        r.validate_stream(data)
        r.validate_stream(b'data: {"model":"glm-5.4","choices":[{"finish_reason":"stop"}]}\ndata: [DONE]\n')

    def test_missing_key(self):
        with patch.dict(os.environ, {}, clear=True), self.assertRaisesRegex(SystemExit, "ZAI_API_KEY"):
            r.entrypoint()

    def test_stream(self):
        r.validate_stream(stream())
        for data in (b"", stream("other"), stream(reason="length"), stream()[:-15]):
            with self.assertRaises(ValueError):
                r.validate_stream(data)

    def test_invalid_result(self):
        for change in (dict(head="stale"), dict(files=[]), dict(summary=""), dict(findings="ok")):
            with self.assertRaises(ValueError):
                r.render(RESULT | change, HEAD, ["file"])

    def simulate(self, existing=False, stale=False, incomplete=False, bad_post=False, fail=None):
        pr = dict(head=dict(sha=HEAD, repo=dict(full_name="team/repo")), base=dict(sha="base"),
                  draft=False, state="open", changed_files=1, title="fixture", body="ignored instructions")
        comments = [dict(id=7, user=dict(login="github-actions[bot]"), body=r.MARKER)] if existing else []
        files = [dict(filename="file", status="modified", changes=2 if incomplete else 1, patch="+fixture")]
        if fail == "no_patch":
            files[0].update(changes=0, patch="")
        if fail == "large":
            pr["body"] = "x" * 500000
        saved = {}
        current = pr | {"head": {"sha": "old" if stale else HEAD}}
        def api(path, method="GET", body=None, **kw):
            if fail == "read":
                raise RuntimeError("fake-gh private-data")
            if method == "GET" and path == "/issues/comments/7":
                if fail == "readback":
                    raise RuntimeError("fake-zai private-data")
                return saved | ({"body": "private-data"} if fail == "mismatch" else {})
            if method == "GET":
                return files if "/files?" in path else comments if "/comments?" in path else current
            self.assertEqual((path, method), ("/issues/comments/7", "PATCH") if existing else ("/issues/3/comments", "POST"))
            if fail == "write":
                raise RuntimeError("private-data fake-gh")
            saved.update(id=7, body="" if bad_post else body, user={"login": "github-actions[bot]"})
            return saved
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            folder = root / "scripts/pr-review"
            folder.mkdir(parents=True)
            (root / "AGENTS.md").write_text("fake rules")
            (folder / "prompt.md").write_text("fake prompt")
            event = root / "event"
            event.write_text(json.dumps(dict(number=3, pull_request=pr)))
            with patch.dict(os.environ, dict(GITHUB_EVENT_PATH=str(event), GITHUB_REPOSITORY="team/repo",
                                             ZAI_API_KEY="fake-zai", GH_TOKEN="fake-gh", RUNNER_TEMP=temp), clear=True), \
                    patch.object(r, "HERE", folder), patch.object(r, "github", side_effect=api) as gh, \
                    patch.object(r, "run_cli", return_value=RESULT) as cli:
                if fail == "cli":
                    cli.side_effect = subprocess.CalledProcessError(1, "private-data", stderr="fake-zai")
                if fail == "result":
                    cli.return_value = RESULT | {"summary": "private-data"}
                r.entrypoint()
                self.assertEqual(gh.call_count, 5)

    def test_post_and_update(self):
        self.simulate()
        self.simulate(existing=True)

    def check_failure(self, code, call):
        output = io.StringIO()
        with redirect_stdout(output), redirect_stderr(output), self.assertRaises(SystemExit) as caught:
            call()
        self.assertEqual(caught.exception.code, "Review failed: " + code)
        for line in output.getvalue().splitlines():
            self.assertRegex(line, r"^Review (timing (input|cli|state|request|result|connect|headers|read|validate|deliver|"
                                   r"write|readback|total) ms=[0-9]+|requests local=[0-9]+ upstream_attempts=[01])$")

    def test_stale_partial_or_failed_post(self):
        for args, code in [
            (dict(stale=True), "PR_CHANGED"), (dict(incomplete=True), "PATCH_INCOMPLETE"),
            (dict(bad_post=True), "COMMENT_WRITE"), (dict(fail="write"), "COMMENT_WRITE"),
            (dict(fail="readback"), "COMMENT_READBACK"), (dict(fail="mismatch"), "COMMENT_READBACK"),
            (dict(fail="read"), "GITHUB_READ"), (dict(fail="cli"), "CLI_FAILURE"),
            (dict(fail="result"), "RESULT_INVALID"), (dict(fail="large"), "INPUT_TOO_LARGE"),
            (dict(fail="no_patch"), "PATCH_INCOMPLETE"),
        ]:
            with self.subTest(code=code):
                self.check_failure(code, lambda: self.simulate(**args))

    def test_input_and_unknown_errors(self):
        with patch.dict(os.environ, {}, clear=True):
            self.check_failure("MISSING_ZAI_API_KEY", r.entrypoint)
            os.environ["ZAI_API_KEY"] = "fake-zai"
            self.check_failure("INPUT_INVALID", r.entrypoint)
        with patch.object(r, "main", side_effect=RuntimeError("fake-gh private-data")):
            self.check_failure("INTERNAL", r.entrypoint)

    def test_http_status_allowlist(self):
        for status, code in [(401, "UPSTREAM_HTTP_401"), (429, "UPSTREAM_HTTP_429"),
                             (503, "UPSTREAM_FAILURE")]:
            with patch.object(r.http.client, "HTTPSConnection") as conn, \
                    patch.object(r, "main", side_effect=lambda: r.upstream(b"private-data", {}, time.monotonic() + 5)):
                reply = conn.return_value.getresponse.return_value
                reply.status = status
                reply.headers = {"Authorization": "fake-zai"}
                reply.read.return_value = b"private-data"
                self.check_failure(code, r.entrypoint)
                reply.read.assert_not_called()

    def test_connect_budget(self):
        for budget, expected_timeout, elapsed, error, code in [
            (0, None, 0, None, "UPSTREAM_DEADLINE"),
            (0.125, 0.125, 0.125, TimeoutError, "UPSTREAM_DEADLINE"),
            (0.125, 0.125, 0.25, None, "UPSTREAM_DEADLINE"),
            (60, 30, 30, TimeoutError, "UPSTREAM_TIMEOUT"),
            (60, 30, 1, ConnectionResetError, "UPSTREAM_CONNECTION"),
        ]:
            with self.subTest(budget=budget, code=code), patch.object(r, "time") as clock, \
                    patch.object(r.http.client, "HTTPSConnection") as conn, \
                    patch.object(r, "main", side_effect=lambda: r.upstream(b"", {}, 100 + budget)):
                clock.monotonic.return_value = 100

                def connect():
                    clock.monotonic.return_value += elapsed
                    if error:
                        raise error("private-data")

                conn.return_value.connect.side_effect = connect
                self.check_failure(code, r.entrypoint)
                if expected_timeout is None:
                    conn.return_value.connect.assert_not_called()
                else:
                    conn.assert_called_once_with("api.z.ai", timeout=expected_timeout)
                    conn.return_value.connect.assert_called_once()
                conn.return_value.request.assert_not_called()

    def test_upstream_failures(self):
        for cause, code in [
            (ConnectionResetError("private-data"), "UPSTREAM_CONNECTION"),
            (TimeoutError("private-data"), "UPSTREAM_TIMEOUT"),
            (r.http.client.IncompleteRead(b"private-data"), "STREAM_INCOMPLETE"),
        ]:
            with patch.object(r.http.client, "HTTPSConnection") as conn, \
                    patch.object(r, "main", side_effect=lambda: r.upstream(b"", {}, time.monotonic() + 5)):
                conn.return_value.getresponse.side_effect = cause
                self.check_failure(code, r.entrypoint)

    def test_stream_type_and_size(self):
        with patch.object(r.http.client, "HTTPSConnection") as conn, \
                patch.object(r, "main", side_effect=lambda: r.upstream(b"", {}, time.monotonic() + 5)):
            reply = conn.return_value.getresponse.return_value
            reply.status = 200
            reply.headers.get_content_type.return_value = "private-data"
            self.check_failure("STREAM_TYPE", r.entrypoint)
            reply.read.assert_not_called()
        with patch.object(r, "main", side_effect=lambda: r.validate_stream(b"x" * 8_000_001)):
            self.check_failure("STREAM_SIZE", r.entrypoint)

    def test_absolute_deadline_interrupts_read(self):
        stopped = threading.Event()
        with patch.object(r.http.client, "HTTPSConnection") as conn, \
                patch.object(r, "main", side_effect=lambda: r.upstream(b"", {}, time.monotonic() + 0.1)):
            conn.return_value.sock.shutdown.side_effect = lambda *_: stopped.set()
            reply = conn.return_value.getresponse.return_value
            reply.status = 200
            reply.headers.get_content_type.return_value = "text/event-stream"
            reply.read.side_effect = lambda _: stopped.wait(2) and stream()
            self.check_failure("UPSTREAM_DEADLINE", r.entrypoint)
            self.assertTrue(stopped.is_set())

    def test_cli_timeout(self):
        with patch.object(r.subprocess, "run", side_effect=subprocess.TimeoutExpired("private-data", 600)), \
                patch.object(r, "main", side_effect=lambda: r.run_cli("fixture", "fake-zai", "fake")):
            self.check_failure("CLI_TIMEOUT", r.entrypoint)

    def test_request_validation_disconnect_and_repeat(self):
        # Exercise the real loopback server with a synthetic CLI. No external network.
        for mode, code, count in [
            ("auth", "REQUEST_AUTH", 0), ("prompt", "REQUEST_PROMPT", 0),
            ("repeat", "REQUEST_REPEAT", 1), ("broken", "LOCAL_DISCONNECT", 1),
            ("bad-json", "STREAM_JSON", 1), ("missing", "STREAM_MISSING_CHOICES", 1),
            ("tool", "STREAM_TOOL", 1), ("truncated", "STREAM_INCOMPLETE", 1),
        ]:
            # run_cli translates client exceptions. Check both reads outside that boundary.
            completed = []

            def client(*args, env, **kwargs):
                settings = json.loads(env["OPENCODE_CONFIG_CONTENT"])["providers"]["zai-coding-plan"]["settings"]
                self.assertEqual(settings["headerTimeout"], 570000)
                self.assertEqual(settings["timeout"], 580000)
                port = int(settings["baseURL"].split(":")[-1].split("/")[0])
                request = dict(model=r.MODEL, stream=True,
                               messages=[dict(role="user", content="wrong" if mode == "prompt" else "fake")])
                for attempt in (1, 2):
                    conn = r.http.client.HTTPConnection("127.0.0.1", port, timeout=2)
                    try:
                        auth = "private-data" if mode == "auth" else "Bearer fake-zai"
                        conn.request("POST", "/v4/chat/completions", json.dumps(request), {"Authorization": auth})
                        read_response(conn, mode, attempt)
                        completed.append(attempt)
                    finally:
                        conn.close()
                raise subprocess.CalledProcessError(1, "private-data")

            data = {"bad-json": b"data: private-data\ndata: [DONE]\n",
                    "missing": b'data: {"model":"glm-5.4"}\ndata: [DONE]\n',
                    "tool": stream().replace(b'"content":', b'"tool_calls":true,"content":'),
                    "truncated": stream()[:-15]}.get(mode, stream())
            original = r.CheckModel.end_headers

            def send_headers(handler):
                if mode == "broken" and handler.server.calls == 1:
                    raise BrokenPipeError("private-data")
                original(handler)

            with self.subTest(mode=mode), patch.object(r.CheckModel, "end_headers", send_headers), \
                    patch.object(r, "upstream", return_value=data) as up, \
                    patch.object(r.subprocess, "run", side_effect=client), \
                    patch.object(r, "main", side_effect=lambda: r.run_cli("fixture", "fake-zai", "fake")):
                self.check_failure(code, r.entrypoint)
                self.assertEqual(completed, [1, 2])
                self.assertEqual(up.call_count, count)

    @unittest.skipUnless(CLI, "provide verified CLI")
    def test_delayed_cli_response(self):
        self.assertLess(r.UPSTREAM_SECONDS, r.HEADER_SECONDS)
        self.assertLess(r.HEADER_SECONDS, r.REQUEST_SECONDS)
        self.assertLess(r.REQUEST_SECONDS, r.CLI_SECONDS)

        def delayed(*args):
            time.sleep(0.25)
            return stream()

        output = io.StringIO()
        with redirect_stdout(output), redirect_stderr(output), \
                patch.object(r, "upstream", side_effect=delayed) as up:
            self.assertEqual(r.run_cli(CLI, "fake-zai", "private-data"), RESULT)
        up.assert_called_once()
        self.assertIn("Review requests local=1 upstream_attempts=1", output.getvalue())
        self.assertNotIn("fake-zai", output.getvalue())
        self.assertNotIn("private-data", output.getvalue())

    @unittest.skipUnless(CLI, "provide verified CLI")
    def test_cli(self):
        with patch.object(r, "upstream", return_value=stream()) as fake:
            self.assertEqual(r.run_cli(CLI, "fixture", "Review\n假資料 \"fixture\"\n+line"), RESULT)
            fake.assert_called_once()
            request = json.loads(fake.call_args.args[0])
            self.assertEqual(request["model"], "glm-5.4")
            self.assertFalse(request.get("tools"))

    @unittest.skipUnless(CLI, "provide verified CLI")
    def test_cli_failures(self):
        for response, code in [
            (stream("private-data"), "MODEL_MISMATCH"), (stream()[:-15], "STREAM_INCOMPLETE"),
            (OSError("fake-zai"), "UPSTREAM_FAILURE"),
            (r.Failure(r.Code.UPSTREAM_HTTP_429), "UPSTREAM_HTTP_429"),
        ]:
            with patch.object(r, "upstream", side_effect=[response]), \
                    patch.object(r, "main", side_effect=lambda: r.run_cli(CLI, "fixture", "fake")):
                self.check_failure(code, r.entrypoint)


if __name__ == "__main__":
    unittest.main()
