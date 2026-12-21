#!/usr/bin/env python3
"""Guard the indentation-based subset used by docs-publish.yml. No YAML dependency."""
from pathlib import Path
import re
import sys

TOOLS = re.compile(r"\b(pnpm|npm|npx|yarn|corepack|vitepress)\b", re.I)
SECRET = re.compile(r"\bsecrets\b", re.I)
BLOCK_SCALAR = re.compile(r"(?:^|[:?-])\s+[|>][1-9+-]*(?:\s+#.*)?$")
REFERENCE = re.compile(r"(?:^\s*|[:?-]\s+|[\[,{]\s*)[&*][^\s\[\],{}]+")
# Reject explicit node tags rather than trying to resolve types or properties
# after them. Exclude shell [[ ! ... ]] tests from flow sequence detection.
YAML_TAG = re.compile(r"(?:^\s*|[:?-]\s+|(?:[,{]|(?<!\[)\[)\s*)!")
TAG_ERROR = "unsupported YAML tag"
REFERENCE_ERROR = "unsupported YAML anchor or alias"
SHA = "${{ needs.check.outputs.sha }}"
WORKFLOW_SHA = "${{ job.workflow_sha }}"
TEAM_REPOSITORY = "elf-express/elf-team-rules"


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
    """Return the checkout error for this job, or None on success."""
    paths = set()
    allowed = {
        "build": {"src"},
        "public": {"src", ".team-rules", "site"},
        "internal": {".team-rules"},
    }[job]
    required = ".team-rules" if job == "internal" else "src"
    error = (f"internal checkout must use {WORKFLOW_SHA} at .team-rules" if job == "internal"
             else f"project checkout must use {SHA} at src")
    for step in blocks(steps, 6):
        if not re.match(r"      - [\w-]+: ", step[0]):
            return error
        uses = [line for line in step if re.search(r"\bactions/checkout\b", line, re.I)]
        if not uses:
            continue
        if len(uses) != 1 or not re.fullmatch(r"      (?:- |  )uses: actions/checkout@\S+(?: +#.*)?", uses[0]):
            return error
        fields = list(blocks(["        " + step[0][8:]] + step[1:], 8))
        inputs = [field for field in fields if field[0] == "        with:"]
        if len(inputs) != 1:
            return error
        values = {}
        for line in inputs[0][1:]:
            match = re.fullmatch(r"          ([\w-]+): (.+)", line)
            if not match or match[1] in values:
                return error
            values[match[1]] = match[2]
        path = values.get("path")
        if path not in allowed or path in paths or (path == "src" and values.get("ref") != SHA):
            return error
        if path == ".team-rules":
            if values.get("repository") != TEAM_REPOSITORY:
                return error
            if values.get("ref") != WORKFLOW_SHA:
                return f"team-rules checkout must use {WORKFLOW_SHA}"
        paths.add(path)
    return None if required in paths else error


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
    if job in ("build", "public", "internal"):
        steps = fields.get("steps")
        error = valid_checkouts(job, steps[1:] if steps and steps[0] == "    steps:" else [])
        if error:
            yield error
            return
    if any(YAML_TAG.search(line) for line in lines):
        yield TAG_ERROR
    if any(REFERENCE.search(line) for line in lines):
        yield REFERENCE_ERROR


def workflow_lines(source):
    """Only drop full-line YAML comments. A block scalar's indented text is data."""
    scalar_parent = None
    for raw in source.splitlines():
        line = raw.rstrip()
        if not line:
            continue
        indent = len(line) - len(line.lstrip())
        if scalar_parent is not None and indent > scalar_parent:
            yield line
            continue
        scalar_parent = None
        if line.lstrip().startswith("#"):
            continue
        if BLOCK_SCALAR.search(line):
            scalar_parent = indent + (2 if line.lstrip().startswith("- ") else 0)
        yield line


def validate(source):
    lines = workflow_lines(source)
    jobs = {}
    found = False
    for section in blocks(lines, 0):
        if section[0] != "jobs:":
            if any(YAML_TAG.search(line) for line in section):
                yield "workflow", TAG_ERROR
            if any(REFERENCE.search(line) for line in section):
                yield "workflow", REFERENCE_ERROR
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
