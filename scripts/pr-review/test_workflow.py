"""Check workflow wiring separately from the standalone reviewer."""
import unittest
import review as r


class Workflow(unittest.TestCase):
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

    def test_safe_failure_step(self):
        workflow = (r.HERE.parents[1] / ".github/workflows/claude-review.yml").read_text()
        _, step = workflow.split("if: failure()")
        for name in ("base", "install", "reviewer"):
            self.assertIn("steps." + name + ".outcome", step)
        for unsafe in ("secrets.", "github.", "env.", "cat ", "curl ", "printenv", "toJson"):
            self.assertNotIn(unsafe, step)


if __name__ == "__main__":
    unittest.main()
