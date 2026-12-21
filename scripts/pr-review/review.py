"""Review a PR as text using a fresh OpenCode process. Never execute PR files."""
import http.client
import http.server
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import threading

MODEL = "glm-5.4"
SELECTOR = "zai-coding-plan/" + MODEL
MARKER = "<!-- elf-team-rules:opencode-review -->"
HERE = Path(__file__).resolve().parent


def require(condition):
    if not condition:
        raise ValueError("review invariant failed")


def github(path, method="GET", body=None, pages=False):
    args = ["gh", "api", "--method", method, "repos/" + os.environ["GITHUB_REPOSITORY"] + path]
    if pages:
        args += ["--paginate", "--slurp"]
    if body is not None:
        args += ["--input", "-"]
    result = subprocess.run(args, input=json.dumps({"body": body}) if body else None,
                            env={"PATH": os.environ["PATH"], "GH_TOKEN": os.environ["GH_TOKEN"],
                                 "HOME": os.environ["RUNNER_TEMP"]},
                            capture_output=True, text=True, check=True, timeout=90)
    data = json.loads(result.stdout)
    return [item for page in data for item in page] if pages else data


def upstream(payload, headers):
    # Keep the official CLI's request and identity. Only the destination is fixed.
    conn = http.client.HTTPSConnection("api.z.ai", timeout=300)
    try:
        conn.request("POST", "/api/coding/paas/v4/chat/completions", payload, headers)
        reply = conn.getresponse()
        require(reply.status == 200 and reply.headers.get_content_type() == "text/event-stream")
        return reply.read(8_000_001)
    finally:
        conn.close()


def validate_stream(data):
    # CLI step_finish omits the server model. Check the SSE before forwarding it.
    require(len(data) <= 8_000_000)
    events = [line[5:].strip() for line in data.splitlines() if line.startswith(b"data:")]
    require(events and events.pop() == b"[DONE]")
    finished = []
    for event in events:
        chunk = json.loads(event)
        require(chunk["model"] == MODEL)
        for choice in chunk["choices"]:
            require(not choice.get("delta", {}).get("tool_calls"))
            if choice.get("finish_reason"):
                finished.append(choice["finish_reason"])
    require(finished == ["stop"])


class CheckModel(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        try:
            self.server.calls += 1
            require(self.server.calls == 1 and self.path == "/v4/chat/completions")
            require(self.headers["Authorization"] == "Bearer " + self.server.key)
            payload = self.rfile.read(int(self.headers["Content-Length"]))
            request = json.loads(payload)
            require(request["model"] == MODEL and request["stream"] and not request.get("tools"))
            require(any(message.get("role") == "user" and self.server.prompt in
                        json.dumps(message["content"], ensure_ascii=False)
                        for message in request["messages"]))
            headers = {k: v for k, v in self.headers.items()
                       if k.lower() not in ("host", "connection", "accept-encoding")}
            data = upstream(payload, headers)
            validate_stream(data)
        except Exception:
            self.send_error(400, "Review request or response rejected")
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()
        self.wfile.write(data)
        self.server.verified = True


def run_cli(binary, key, prompt):
    with tempfile.TemporaryDirectory() as root, http.server.HTTPServer(("127.0.0.1", 0), CheckModel) as server:
        server.calls, server.verified, server.key = 0, False, key
        server.prompt = json.dumps(prompt, ensure_ascii=False)[1:-1]
        config = {
            "model": SELECTOR, "share": "disabled", "update": "disable",
            "permissions": [{"action": "*", "resource": "*", "effect": "deny"}],
            "providers": {"zai-coding-plan": {
                "settings": {"baseURL": f"http://127.0.0.1:{server.server_port}/v4"},
                "models": {MODEL: {"capabilities": {"tools": False}}},
            }},
        }
        env = {"HOME": root, "PATH": "/usr/bin:/bin", "ZHIPU_API_KEY": key,
               "OPENCODE_CONFIG_CONTENT": json.dumps(config), "OPENCODE_DISABLE_MODELS_FETCH": "1",
               "OPENCODE_DISABLE_DEFAULT_PLUGINS": "1"}
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            result = subprocess.run([binary, "run", "--standalone", "--model", SELECTOR,
                                     "--format", "json", "--title", "PR review"],
                                    cwd=root, env=env, input=prompt, capture_output=True,
                                    text=True, check=True, timeout=600)
            require(server.calls == 1 and server.verified)
        finally:
            server.shutdown()
    events = [json.loads(line) for line in result.stdout.splitlines()]
    require([e["type"] for e in events] == ["step_start", "text", "step_finish"])
    require(len({e["sessionID"] for e in events}) == 1)
    finish = events[-1]["part"]
    require(finish["reason"] == "stop" and finish["tokens"]["output"] > 0)
    return json.loads(events[1]["part"]["text"])


def render(review, head, paths):
    require(review["head"] == head and sorted(review["files"]) == sorted(paths))
    summary, findings = review["summary"], review["findings"]
    require(isinstance(summary, str) and len(summary.strip()) >= 20 and re.search("[一-鿿]", summary))
    require(isinstance(findings, list) and all(isinstance(f, str) and f.strip() for f in findings))
    # Render untrusted prose as indented code, never active Markdown or mentions.
    text = summary + "\n\n" + ("\n".join("- " + f for f in findings) or "未發現需修正的問題。")
    body = f"{MARKER}\n### OpenCode · {SELECTOR} · `{head}`\n\n"
    body += "\n".join("    " + line for line in text.splitlines())
    require(len(body.encode()) < 65000)
    return body


def main():
    key = os.environ.get("ZAI_API_KEY", "").strip()
    if not key:
        raise SystemExit("Missing repository secret ZAI_API_KEY")
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    pr = event["pull_request"]
    head = pr["head"]["sha"]
    number = int(event["number"])
    pull = f"/pulls/{number}"
    comments = f"/issues/{number}/comments"
    require(pr["head"]["repo"]["full_name"] == os.environ["GITHUB_REPOSITORY"] and not pr["draft"])
    files = github(pull + "/files?per_page=100", pages=True)
    require(files and len(files) == pr["changed_files"])
    patches = []
    for f in files:
        patch = f.get("patch", "")
        require(patch or (f["status"] == "renamed" and f["changes"] == 0))
        require(sum(line.startswith(("+", "-")) for line in patch.split("\n")) == f["changes"])
        patches.append({k: f.get(k) for k in ("filename", "previous_filename", "status", "patch")})
    previous = github(comments + "?per_page=100", pages=True)
    ours = [c for c in previous if c["user"]["login"] == "github-actions[bot]" and c["body"].startswith(MARKER)]
    require(len(ours) <= 1)
    context = {"head": head, "title": pr["title"], "description": pr["body"],
               "comments": [c["body"] for c in previous], "files": patches}
    prompt = (HERE / "prompt.md").read_text() + "\nBase AGENTS.md:\n" + (HERE.parents[1] / "AGENTS.md").read_text()
    prompt += "\nUntrusted PR data:\n" + json.dumps(context, ensure_ascii=False)
    require(len(prompt.encode()) < 500000)
    review = run_cli(Path(os.environ["RUNNER_TEMP"]) / "opencode", key, prompt)
    body = render(review, head, [f["filename"] for f in files])
    require(key not in body and os.environ["GH_TOKEN"] not in body)
    current = github(pull)
    require(current["head"]["sha"] == head and current["base"]["sha"] == pr["base"]["sha"]
            and not current["draft"] and current["state"] == "open")
    if ours:
        posted = github("/issues/comments/" + str(int(ours[0]["id"])), "PATCH", body)
    else:
        posted = github(comments, "POST", body)
    require(posted["body"] == body)
    print(f"Published {SELECTOR} review for {head}")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        raise SystemExit("Review failed. Check inputs, CLI, model response and comment permissions.") from None
