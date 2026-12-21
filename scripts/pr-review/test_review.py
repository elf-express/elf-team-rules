"""Offline tests. Pass a verified OpenCode 2.6.6 executable for CLI contract tests."""
from contextlib import redirect_stderr, redirect_stdout
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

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


class Review(unittest.TestCase):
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
        self.assertEqual(output.getvalue(), "")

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
                    patch.object(r, "main", side_effect=lambda: r.upstream(b"private-data", {})):
                reply = conn.return_value.getresponse.return_value
                reply.status = status
                reply.headers = {"Authorization": "fake-zai"}
                reply.read.return_value = b"private-data"
                self.check_failure(code, r.entrypoint)
                reply.read.assert_not_called()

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
