#!/usr/bin/env python3
"""Guard the indentation-based subset used by docs-publish.yml. No YAML dependency."""
from pathlib import Path
import re
import sys

TOOLS = re.compile(r"\b(pnpm|npm|npx|yarn|corepack|vitepress)\b", re.I)
SECRET = re.compile(r"\bsecrets\b", re.I)
SHA = "${{ needs.check.outputs.sha }}"


def blocks(lines, indent):
    """Split at each sibling, keeping all nested lines with their parent."""
    block = []
    for line in lines:
        if block and len(line) - len(line.lstrip()) <= indent:
            yield block
            block = []
        block.append(line)
    if block:
        yield block


def valid_checkouts(job, steps):
    paths = set()
    allowed = {"src"} if job == "build" else {"src", ".team-rules", "site"}
    for step in blocks(steps, 6):
        if not re.match(r"      - [\w-]+: ", step[0]):
            return False
        uses = [line for line in step if re.search(r"\bactions/checkout\b", line, re.I)]
        if not uses:
            continue
        if len(uses) != 1 or not re.fullmatch(r"      (?:- |  )uses: actions/checkout@\S+(?: +#.*)?", uses[0]):
            return False
        fields = list(blocks(["        " + step[0][8:]] + step[1:], 8))
        inputs = [field for field in fields if field[0] == "        with:"]
        if len(inputs) != 1:
            return False
        values = {}
        for line in inputs[0][1:]:
            match = re.fullmatch(r"          ([\w-]+): (.+)", line)
            if not match or match[1] in values:
                return False
            values[match[1]] = match[2]
        path = values.get("path")
        if path not in allowed or path in paths or (path == "src" and values.get("ref") != SHA):
            return False
        paths.add(path)
    return "src" in paths


def check_job(job, lines):
    body = "\n".join(lines)
    if job != "build":
        yield from sorted(set(TOOLS.findall(body.lower())))
    elif SECRET.search(body):
        yield "must not use secrets"

    fields = {}
    for field in blocks(lines, 4):
        match = re.fullmatch(r"    ([\w-]+):(?: .*)?", field[0])
        if not match or match[1] in fields:
            yield "unsupported or duplicate job field"
            continue
        fields[match[1]] = field

    if job != "internal" and fields.get("runs-on") != ["    runs-on: ubuntu-latest"]:
        yield "must use runs-on: ubuntu-latest"
    if job == "build" and fields.get("permissions") != ["    permissions:", "      contents: read"]:
        yield "permissions must be exactly contents: read"
    if job in ("build", "public"):
        steps = fields.get("steps")
        if not steps or steps[0] != "    steps:" or not valid_checkouts(job, steps[1:]):
            yield f"project checkout must use {SHA} at src"


def validate(source):
    lines = []
    for raw in source.splitlines():
        # A # inside a quoted string can precede a live expression.
        line = raw.rstrip()
        if line and not line.lstrip().startswith("#"):
            lines.append(line)
    jobs = {}
    found = False
    for section in blocks(lines, 0):
        if section[0] != "jobs:":
            if not re.fullmatch(r"[\w-]+:(?: .*)?", section[0]) or section[0].startswith("jobs:"):
                yield "workflow", "unsupported workflow syntax"
            for i, line in enumerate(section):
                # workflow_call declares the secret, without reading its value.
                if (line == "    secrets:" and section[0] == "on:" and
                        next((s for s in reversed(section[:i]) if s.startswith("  ") and
                              not s.startswith("   ")), None) == "  workflow_call:"):
                    continue
                if SECRET.search(line):
                    yield "workflow", "secret used outside a job"
            continue
        if found:
            yield "workflow", "duplicate jobs"
        found = True
        for block in blocks(section[1:], 2):
            match = re.fullmatch(r"  ([\w-]+):", block[0])
            if not match or match[1] in jobs:
                yield "workflow", "unsupported or duplicate job"
                continue
            jobs[match[1]] = block[1:]
    for job in ("build", "public", "internal"):
        if job not in jobs:
            yield job, "not found"
    for job, lines in jobs.items():
        for reason in check_job(job, lines):
            yield job, reason


if __name__ == "__main__":
    path = Path(sys.argv[1])
    errors = list(validate(path.read_text(encoding="utf-8")))
    for job, reason in errors:
        print(f"ERR\t{path} job {job} — {reason}")
    sys.exit(int(bool(errors)))
