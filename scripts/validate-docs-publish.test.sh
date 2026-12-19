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


def verify(content, expected=""):
    with tempfile.TemporaryDirectory(prefix="t3-") as tmp:
        path = Path(tmp) / "workflow.yml"
        path.write_bytes(content.encode())
        result = subprocess.run(checker + [str(path)], capture_output=True, text=True)
        lines = result.stdout.splitlines()
        if result.stderr or result.returncode != int(bool(expected)) or (
            expected and (len(lines) != 1 or not lines[0].startswith(f"ERR\t{path} job {expected}"))
        ) or (not expected and lines):
            sys.exit(f"FAIL {expected or 'clean workflow'}: {result}")
        print("PASS", expected or "clean workflow")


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
PY
