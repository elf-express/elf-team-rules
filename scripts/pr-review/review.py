"""Review a PR as text using a fresh OpenCode process. Never execute PR files."""
from contextlib import contextmanager
from enum import Enum, auto
import http.client
import http.server
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import tempfile
import threading
import time

# The local proxy withholds headers until the whole stream passes validation.
# Leave room for validation, delivery, and process exit, in that order.
UPSTREAM_SECONDS = 540
HEADER_SECONDS = 570
REQUEST_SECONDS = 580
CLI_SECONDS = 600

MODEL = "glm-5.4"
SELECTOR = "zai-coding-plan/" + MODEL
MARKER = "<!-- elf-team-rules:opencode-review -->"
HERE = Path(__file__).resolve().parent


class Code(Enum):
    MISSING_ZAI_API_KEY = auto()
    INPUT_INVALID = auto()
    INPUT_TOO_LARGE = auto()
    PATCH_INCOMPLETE = auto()
    GITHUB_READ = auto()
    PR_CHANGED = auto()
    CLI_FAILURE = auto()
    CLI_TIMEOUT = auto()
    REQUEST_INVALID = auto()
    REQUEST_AUTH = auto()
    REQUEST_PROMPT = auto()
    REQUEST_REPEAT = auto()
    LOCAL_TIMEOUT = auto()
    LOCAL_DISCONNECT = auto()
    LOCAL_FAILURE = auto()
    UPSTREAM_CONNECTION = auto()
    UPSTREAM_TIMEOUT = auto()
    UPSTREAM_DEADLINE = auto()
    STREAM_TYPE = auto()
    STREAM_SIZE = auto()
    STREAM_JSON = auto()
    STREAM_MISSING_CHOICES = auto()
    STREAM_STRUCTURE = auto()
    STREAM_TOOL = auto()
    UPSTREAM_FAILURE = auto()
    UPSTREAM_HTTP_401 = auto()
    UPSTREAM_HTTP_429 = auto()
    MODEL_MISMATCH = auto()
    STREAM_INVALID = auto()
    STREAM_INCOMPLETE = auto()
    RESULT_INVALID = auto()
    COMMENT_WRITE = auto()
    COMMENT_READBACK = auto()
    INTERNAL = auto()


class Failure(ValueError):
    def __init__(self, code):
        self.code = code


@contextmanager
def elapsed(label):
    start = time.monotonic()
    try:
        yield
    finally:
        print(f"Review timing {label} ms={int((time.monotonic() - start) * 1000)}", flush=True)


@contextmanager
def stage(code):
    try:
        yield
    except Failure:
        raise
    except Exception:
        raise Failure(code) from None


def require(condition, code=None):
    if not condition:
        if code is not None:
            raise Failure(code)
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


def upstream(payload, headers, deadline):
    # A socket timeout limits idle periods only. Interrupt a trickling response
    # at the absolute deadline too, including when HTTPResponse owns the socket.
    expired = threading.Event()
    timer = None

    def interrupt(sock):
        expired.set()
        try:
            sock.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass  # already closed

    # Bound the socket timeout before a socket exists for the interrupt timer.
    # DNS and multiple address attempts may still outlast this per-socket limit.
    remaining = deadline - time.monotonic()
    require(remaining > 0, Code.UPSTREAM_DEADLINE)
    conn = http.client.HTTPSConnection("api.z.ai", timeout=min(30, remaining))
    try:
        with elapsed("connect"):
            conn.connect()
        remaining = deadline - time.monotonic()
        require(remaining > 0, Code.UPSTREAM_DEADLINE)
        conn.sock.settimeout(min(300, remaining))
        timer = threading.Timer(remaining, interrupt, args=(conn.sock,))
        timer.start()
        with elapsed("headers"):
            conn.request("POST", "/api/coding/paas/v4/chat/completions", payload, headers)
            reply = conn.getresponse()
        if reply.status != 200:
            raise Failure({401: Code.UPSTREAM_HTTP_401, 429: Code.UPSTREAM_HTTP_429}
                          .get(reply.status, Code.UPSTREAM_FAILURE))
        require(reply.headers.get_content_type() == "text/event-stream", Code.STREAM_TYPE)
        with elapsed("read"):
            data = reply.read(8_000_001)
        require(not expired.is_set() and time.monotonic() < deadline, Code.UPSTREAM_DEADLINE)
        return data
    except (OSError, http.client.HTTPException) as error:
        if expired.is_set() or time.monotonic() >= deadline:
            raise Failure(Code.UPSTREAM_DEADLINE) from None
        if isinstance(error, TimeoutError):
            raise Failure(Code.UPSTREAM_TIMEOUT) from None
        if isinstance(error, http.client.IncompleteRead):
            raise Failure(Code.STREAM_INCOMPLETE) from None
        raise Failure(Code.UPSTREAM_CONNECTION) from None
    finally:
        if timer is not None:
            timer.cancel()
        conn.close()


def validate_stream(data):
    # CLI step_finish omits the server model. Check the SSE before forwarding it.
    require(len(data) <= 8_000_000, Code.STREAM_SIZE)
    events = [line[5:].strip() for line in data.splitlines() if line.startswith(b"data:")]
    require(events and events.pop() == b"[DONE]", Code.STREAM_INCOMPLETE)
    finished = []
    for event in events:
        with stage(Code.STREAM_JSON):
            chunk = json.loads(event)
        require(isinstance(chunk, dict) and "model" in chunk, Code.STREAM_STRUCTURE)
        require(chunk["model"] == MODEL, Code.MODEL_MISMATCH)
        require("choices" in chunk, Code.STREAM_MISSING_CHOICES)
        require(isinstance(chunk["choices"], list), Code.STREAM_STRUCTURE)
        for choice in chunk["choices"]:
            require(isinstance(choice, dict), Code.STREAM_STRUCTURE)
            delta = choice.get("delta", {})
            require(isinstance(delta, dict), Code.STREAM_STRUCTURE)
            require(not delta.get("tool_calls"), Code.STREAM_TOOL)
            if choice.get("finish_reason"):
                finished.append(choice["finish_reason"])
    require(finished == ["stop"], Code.STREAM_INCOMPLETE)


class ReviewServer(http.server.HTTPServer):
    failure = None

    def handle_error(self, request, client_address):
        # socketserver otherwise prints a traceback, including exception text.
        self.failure = self.failure or Code.LOCAL_FAILURE


class CheckModel(http.server.BaseHTTPRequestHandler):
    timeout = 15

    def log_message(self, *args):
        pass

    def do_POST(self):
        try:
            # HTTPServer handles one POST at a time. Never forward a second
            # request, even if OpenCode retries after a lost connection.
            self.server.calls += 1
            require(self.server.calls == 1, Code.REQUEST_REPEAT)
            with elapsed("request"):
                require(self.path == "/v4/chat/completions")
                require(self.headers["Authorization"] == "Bearer " + self.server.key, Code.REQUEST_AUTH)
                size = int(self.headers["Content-Length"])
                require(size > 0)
                payload = self.rfile.read(size)
                require(len(payload) == size, Code.LOCAL_DISCONNECT)
                request = json.loads(payload)
                require(request["model"] == MODEL, Code.MODEL_MISMATCH)
                require(request["stream"] and not request.get("tools"))
                require(any(message.get("role") == "user" and self.server.prompt in
                            json.dumps(message["content"], ensure_ascii=False)
                            for message in request["messages"]), Code.REQUEST_PROMPT)
                headers = {k: v for k, v in self.headers.items()
                           if k.lower() not in ("host", "connection", "accept-encoding")}
            with stage(Code.UPSTREAM_FAILURE):
                require(time.monotonic() < self.server.deadline, Code.UPSTREAM_DEADLINE)
                self.server.attempts += 1
                data = upstream(payload, headers, self.server.deadline)
            with elapsed("validate"), stage(Code.STREAM_INVALID):
                validate_stream(data)
            with elapsed("deliver"):
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream")
                self.end_headers()
                self.wfile.write(data)
                self.server.verified = True
        except TimeoutError:
            self.server.failure = self.server.failure or Code.LOCAL_TIMEOUT
        except ConnectionError:
            self.server.failure = self.server.failure or Code.LOCAL_DISCONNECT
        except Exception as error:
            code = error.code if isinstance(error, Failure) else Code.REQUEST_INVALID
            self.server.failure = self.server.failure or code
            self.send_error(400, "Review request or response rejected")


def run_cli(binary, key, prompt):
    with tempfile.TemporaryDirectory() as root, ReviewServer(("127.0.0.1", 0), CheckModel) as server:
        server.calls, server.verified, server.key = 0, False, key
        server.attempts = 0
        server.deadline = time.monotonic() + UPSTREAM_SECONDS
        server.prompt = json.dumps(prompt, ensure_ascii=False)[1:-1]
        config = {
            "model": SELECTOR, "share": "disabled", "update": "disable",
            "permissions": [{"action": "*", "resource": "*", "effect": "deny"}],
            "providers": {"zai-coding-plan": {
                "settings": {"baseURL": f"http://127.0.0.1:{server.server_port}/v4",
                             "headerTimeout": HEADER_SECONDS * 1000,
                             "timeout": REQUEST_SECONDS * 1000},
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
                                    text=True, check=True, timeout=CLI_SECONDS)
        except subprocess.TimeoutExpired:
            raise Failure(server.failure or Code.CLI_TIMEOUT) from None
        except Exception:
            raise Failure(server.failure or Code.CLI_FAILURE) from None
        finally:
            server.shutdown()
            print(f"Review requests local={server.calls} upstream_attempts={server.attempts}", flush=True)
        if server.failure:
            raise Failure(server.failure)
        require(server.calls == 1 and server.verified, Code.CLI_FAILURE)
    events = [json.loads(line) for line in result.stdout.splitlines()]
    require([e["type"] for e in events] == ["step_start", "text", "step_finish"])
    require(len({e["sessionID"] for e in events}) == 1)
    finish = events[-1]["part"]
    require(finish["reason"] == "stop" and finish["tokens"]["output"] > 0)
    with stage(Code.RESULT_INVALID):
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


def inputs():
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    pr = event["pull_request"]
    number = int(event["number"])
    pull = f"/pulls/{number}"
    comments = f"/issues/{number}/comments"
    require(pr["head"]["repo"]["full_name"] == os.environ["GITHUB_REPOSITORY"] and not pr["draft"])
    with stage(Code.GITHUB_READ):
        files = github(pull + "/files?per_page=100", pages=True)
    require(files and len(files) == pr["changed_files"], Code.PATCH_INCOMPLETE)
    patches = []
    for f in files:
        patch = f.get("patch", "")
        require(patch or (f["status"] == "renamed" and f["changes"] == 0), Code.PATCH_INCOMPLETE)
        require(sum(line.startswith(("+", "-")) for line in patch.split("\n")) == f["changes"], Code.PATCH_INCOMPLETE)
        patches.append({k: f.get(k) for k in ("filename", "previous_filename", "status", "patch")})
    with stage(Code.GITHUB_READ):
        previous = github(comments + "?per_page=100", pages=True)
    ours = [c for c in previous if c["user"]["login"] == "github-actions[bot]" and c["body"].startswith(MARKER)]
    require(len(ours) <= 1)
    context = {"head": pr["head"]["sha"], "title": pr["title"], "description": pr["body"],
               "comments": [c["body"] for c in previous], "files": patches}
    prompt = (HERE / "prompt.md").read_text() + "\nBase AGENTS.md:\n" + (HERE.parents[1] / "AGENTS.md").read_text()
    prompt += "\nUntrusted PR data:\n" + json.dumps(context, ensure_ascii=False)
    require(len(prompt.encode()) < 500000, Code.INPUT_TOO_LARGE)
    return pr, pull, comments, ours, prompt, [f["filename"] for f in files]


def main():
    key = os.environ.get("ZAI_API_KEY", "").strip()
    require(key, Code.MISSING_ZAI_API_KEY)
    with elapsed("input"), stage(Code.INPUT_INVALID):
        pr, pull, comments, ours, prompt, paths = inputs()
        head = pr["head"]["sha"]
        require(re.fullmatch("[0-9a-f]{40}", head) and os.environ.get("GH_TOKEN"))
    with elapsed("cli"), stage(Code.CLI_FAILURE):
        review = run_cli(Path(os.environ["RUNNER_TEMP"]) / "opencode", key, prompt)
    with elapsed("result"), stage(Code.RESULT_INVALID):
        body = render(review, head, paths)
        require(key not in body and os.environ["GH_TOKEN"] not in body)
    with elapsed("state"), stage(Code.GITHUB_READ):
        current = github(pull)
        require(current["head"]["sha"] == head and current["base"]["sha"] == pr["base"]["sha"]
                and not current["draft"] and current["state"] == "open", Code.PR_CHANGED)
    with elapsed("write"), stage(Code.COMMENT_WRITE):
        if ours:
            posted = github("/issues/comments/" + str(int(ours[0]["id"])), "PATCH", body)
            require(posted["id"] == ours[0]["id"])
        else:
            posted = github(comments, "POST", body)
        require(posted["body"] == body)
        comment_id = int(posted["id"])
    with elapsed("readback"), stage(Code.COMMENT_READBACK):
        saved = github(f"/issues/comments/{comment_id}")
        require(saved["id"] == comment_id and saved["body"] == body
                and saved["user"]["login"] == "github-actions[bot]")
    print(f"Published {SELECTOR} review for {head}")


def entrypoint():
    try:
        with elapsed("total"), stage(Code.INTERNAL):
            main()
    except Failure as error:
        # Never interpolate CLI output, exception text, API bodies or headers.
        code = error.code if isinstance(error.code, Code) else Code.INTERNAL
        raise SystemExit("Review failed: " + code.name) from None


if __name__ == "__main__":
    entrypoint()
