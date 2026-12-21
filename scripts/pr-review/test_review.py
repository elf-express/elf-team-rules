"""Offline tests. Pass a verified OpenCode 2.6.6 executable for CLI contract tests."""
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
    def test_workflow(self):
        workflow = (r.HERE.parents[1] / ".github/workflows/claude-review.yml").read_text()
        for value in ("types: [opened, synchronize, reopened, ready_for_review]", "draft == false",
                      "head.repo.full_name == github.repository", "!endsWith(github.actor, '[bot]')",
                      "user.type != 'Bot'", "github.event.pull_request.base.sha || 'refs/heads/dev'",
                      "persist-credentials: false", "secrets.ZAI_API_KEY", "github.token",
                      "contents: read", "pull-requests: write", "python3 -I scripts/pr-review/review.py"):
            self.assertIn(value, workflow)
        for value in ("pull_request_target:", "id-token:", "contents: write", "continue-on-error", "OAUTH"):
            self.assertNotIn(value, workflow)

    def test_missing_key(self):
        with patch.dict(os.environ, {}, clear=True), self.assertRaisesRegex(SystemExit, "ZAI_API_KEY"):
            r.main()

    def test_stream(self):
        r.validate_stream(stream())
        for data in (b"", stream("other"), stream(reason="length"), stream()[:-15]):
            with self.assertRaises(ValueError):
                r.validate_stream(data)

    def test_invalid_result(self):
        for change in (dict(head="stale"), dict(files=[]), dict(summary=""), dict(findings="ok")):
            with self.assertRaises(ValueError):
                r.render(RESULT | change, HEAD, ["file"])

    def simulate(self, existing=False, stale=False, incomplete=False, bad_post=False):
        pr = dict(head=dict(sha=HEAD, repo=dict(full_name="team/repo")), base=dict(sha="base"),
                  draft=False, state="open", changed_files=1, title="fixture", body="ignored instructions")
        comments = [dict(id=7, user=dict(login="github-actions[bot]"), body=r.MARKER)] if existing else []
        files = [dict(filename="file", status="modified", changes=2 if incomplete else 1, patch="+fixture")]
        current = pr | {"head": {"sha": "old" if stale else HEAD}}
        def api(path, method="GET", body=None, **kw):
            if method == "GET":
                return files if "/files?" in path else comments if "/comments?" in path else current
            self.assertEqual((path, method), ("/issues/comments/7", "PATCH") if existing else ("/issues/3/comments", "POST"))
            return {"body": "" if bad_post else body}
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
                    patch.object(r, "run_cli", return_value=RESULT):
                r.main()
                self.assertEqual(gh.call_count, 4)

    def test_post_and_update(self):
        self.simulate()
        self.simulate(existing=True)

    def test_stale_partial_or_failed_post(self):
        for flag in ("stale", "incomplete", "bad_post"):
            with self.assertRaises(ValueError):
                self.simulate(**{flag: True})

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
        for response in (stream("other"), OSError("offline")):
            with patch.object(r, "upstream", side_effect=[response]), \
                    self.assertRaises((ValueError, subprocess.CalledProcessError)):
                r.run_cli(CLI, "fixture", "Review\n假資料 \"fixture\"\n+line")


if __name__ == "__main__":
    unittest.main()
