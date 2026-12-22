#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
from pathlib import Path
import re
import subprocess
import sys
import tempfile

source = Path(".github/workflows/docs-publish.yml").read_text(encoding="utf-8")
checker = [sys.executable, "scripts/validate-docs-publish.py"]


# Every checkout job must reject PR contexts before allocating a runner.
gate = "(github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v') && !github.event.deleted) || github.event_name == 'workflow_dispatch'"
for job in ("check", "build", "public", "internal"):
    block = source.split(f"\n  {job}:\n", 1)[1].split("    steps:", 1)[0]
    condition = gate if job in ("check", "build") else f"({gate}) && needs.check.outputs.target == '{job}'"
    assert f"    if: {condition}\n" in block, job
assert "&& 'refs/heads/gh-pages' || needs.check.outputs.sha" in source

failures = []


def verify(content, expected="", *additional):
    with tempfile.TemporaryDirectory(prefix="t3-") as tmp:
        path = Path(tmp) / "workflow.yml"
        path.write_bytes(content.encode())
        result = subprocess.run(checker + [str(path)], capture_output=True, text=True)
        lines = result.stdout.splitlines()
        expected_lines = (expected, *additional) if expected else ()
        if (result.stderr or result.returncode != int(bool(expected))
                or len(lines) != len(expected_lines)
                or any(not line.startswith(f"ERR\t{path} job {reason}")
                       for line, reason in zip(lines, expected_lines))):
            failures.append(f"FAIL {expected_lines or 'clean workflow'}: {result}")
        else:
            print("PASS", expected_lines or "clean workflow")


def reject(job, before, after, reason):
    section = re.search(rf"^  {job}:\n(?:^    .*\n|^\n)+", source, re.M) if job else None
    original = section.group() if section else source
    if (job and not section) or original.count(before) != 1 or before == after:
        sys.exit(f"fixture did not change uniquely: {job} {reason}")
    changed = source.replace(original, original.replace(before, after, 1), 1)
    verify(changed, f"{job or 'workflow'} — {reason}")


verify(source)
verify(source.replace("\n", "\r\n"))
verify(source + "    # pnpm vitepress\n")
for job, command in [("public", "pnpm install"), ("internal", "vitepress build"),
                     ("check", "npm ci"), ("public", "npx tool"),
                     ("internal", "corepack enable"), ("public", "yarn install")]:
    reject(job, "    steps:", f"    steps:\n      - run: {command}", command.split()[0])

secret = "${{ secrets.DOCS_INTERNAL_DOMAINS }}"
reject("build", "    steps:", f"    env:\n      VALUE: {secret}\n    steps:", "must not use secrets")
reject("", "\njobs:\n", f"\nenv:\n  VALUE: {secret}\njobs:\n", "secret used outside a job")
reject("build", "    steps:", f'    env:\n      VALUE: "prefix # {secret}"\n    steps:', "must not use secrets")
reject("build", "    steps:", "    steps:\n      - *other_step", "project checkout must use")
reject("public", "    steps:", "    steps:\n      - run: pnpm install && pnpm test", "pnpm")
for missing in ["build", "public", "internal"]:
    changed, count = re.subn(rf"^  {missing}:\n(?:^    .*\n|^\n)+", "", source, flags=re.M)
    if count != 1:
        sys.exit(f"missing fixture: {missing}")
    verify(changed, f"{missing} — not found")
perms = "    permissions:\n      contents: read\n"
for replacement in ["", perms.replace("read", "write"), perms + "      pages: write\n"]:
    reject("build", perms, replacement, "permissions must be exactly contents: read")
for runner in ["[self-hosted, docs]", "docs"]:
    reject("build", "runs-on: ubuntu-latest", "runs-on: " + runner, "must use runs-on: ubuntu-latest")
for job in ["build", "public"]:
    reject(job, "ref: ${{ needs.check.outputs.sha }}", "ref: refs/tags/${{ needs.check.outputs.tag }}",
           "project checkout must use")
    reject(job, "path: src\n", "path: elsewhere\n", "project checkout must use")

for job in ["public", "internal"]:
    reject(job, "ref: ${{ job.workflow_sha }}", "ref: refs/tags/${{ needs.check.outputs.tag }}",
           "team-rules checkout must use")
reject("internal", "    steps:",
       "    steps:\n      - uses: actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09 # v5.1.0\n"
       "        with:\n          ref: ${{ needs.check.outputs.sha }}\n          path: src\n",
       "internal checkout must use")
reject("internal", "path: .team-rules\n", "path: elsewhere\n", "internal checkout must use")
for job, reason in [("public", "project checkout must use"), ("internal", "internal checkout must use")]:
    reject(job, "repository: elf-express/elf-team-rules", "repository: ${{ github.repository }}", reason)

for scalar in ["|", ">- # folded value"]:
    reject("build", "    steps:", f"    env:\n      NOTE: {scalar}\n        # {secret}\n    steps:",
           "must not use secrets")
    reject("", "\njobs:\n", f"\nenv:\n  NOTE: {scalar}\n    # {secret}\njobs:\n", "secret used outside a job")

unsupported = "unsupported YAML anchor or alias"
for job in ["check", "build", "public", "internal"]:
    reject(job, "    steps:", "    env:\n      VALUE: &setting hello\n    steps:", unsupported)
    reject(job, "    steps:", "    env:\n      VALUE: *setting\n    steps:", unsupported)
changed = source
for job, command in [("build", "&install pnpm install"), ("internal", "*install")]:
    head, marker, tail = changed.partition(f"\n  {job}:\n")
    if not marker or "    steps:" not in tail:
        sys.exit(f"missing steps: {job}")
    changed = head + marker + tail.replace("    steps:", f"    steps:\n      - run: {command}", 1)
verify(changed, f"build — {unsupported}", f"internal — {unsupported}")

tag_error = "unsupported YAML tag"
for tag in ["!!str", "!<tag:yaml.org,2002:str>", "!local", "!"]:
    reject("build", "    steps:", f"    env:\n      NOTE: {tag} |\n        # {secret}\n    steps:", tag_error)
    reject("", "\njobs:\n", f"\nenv:\n  NOTE: {tag} >-\n    # {secret}\njobs:\n", tag_error)
for job in ["check", "build", "public", "internal"]:
    reject(job, "    steps:", "    steps:\n      - run: !!str &command echo hello", tag_error)

if failures:
    sys.exit("\n".join(failures))
PY
