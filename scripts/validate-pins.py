"""Check `uses:` pins in elf-* skills and shared workflows against the elf-stack pin table.

Decisions:
- Table key is the full string before '@' (subpath actions such as
  github/codeql-action/init keep their subpath).
- Version is the first token after '#' in the trailing comment.
- Lookup is by the (action, sha) pair, so one action may have several rows.
- Files are read with open(path, encoding="utf-8") in text mode (CRLF safe).
"""
import argparse, os, re, sys

sys.stdout.reconfigure(encoding="utf-8")  # messages contain an em dash
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("table_path")
parser.add_argument("--file", action="append", default=[])
parser.add_argument("--shared-dir", action="append", default=[])
parser.add_argument("dirs", nargs="*")
args = parser.parse_intermixed_args()
table_path = args.table_path

row_re = re.compile(r"^\|\s*`([^`\s]+/[^`\s]+)`\s*\|\s*([^|]+?)\s*\|\s*`([0-9a-f]{40})`\s*\|")
uses_re = re.compile(r"""^\s*(?:-\s+)?uses:\s*["']?([^\s@'"]+)@([^\s'"]+)["']?(.*)$""")
any_uses_re = re.compile(r"^\s*(?:-\s+)?uses:\s*(\S+)")
sha_re = re.compile(r"^[0-9a-f]{40}$")
# An owner/name@tag reference in prose or code (bare '@vN' and 'tauri@v2' do not match).
tag_ref_re = re.compile(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.*-]+@(?:v[0-9]+|stable|main|master)\b")
comment_re = re.compile(r"^\s+#\s*(\S+)")

team_release_re = re.compile(
    r"""^\s*(?:-\s+)?uses:\s*(["']?)elf-express/elf-team-rules/\.github/workflows/"""
    r"""[A-Za-z0-9._-]+\.ya?ml@release\1(?:\s+#.*)?\s*$"""
)

table = {}
try:
    with open(table_path, encoding="utf-8") as f:
        for line in f:
            m = row_re.match(line)
            if m:
                table[(m.group(1), m.group(3))] = m.group(2)
except OSError:
    # The empty-table check below reports an unreadable pin table.
    pass
if not table:
    print(f"ERR\taction pin table not found in {table_path}")


# Skip quoted values (including YAML's doubled single quotes and backslash
# escapes) when looking for a comment marker at line start or after whitespace.
# Only begin a quoted scalar at a node boundary. An apostrophe inside a
# plain value like "What's new" must not pair with one in the comment.
yaml_token = re.compile(
    r"""(?:^|[:{,\[]|(?<!\S)[?-](?=\s))\s*(?:'(?:[^']|'')*'|"(?:[^"\\]|\\.)*")"""
    r"""|(?P<comment>(?<!\S)#)"""
)


def has_workflow_call(lines):
    root_indent = None
    in_on = False
    saw_on = False
    for line in lines:
        for token in yaml_token.finditer(line):
            if token.lastgroup == "comment":
                line = line[:token.start()]
                break
        content = line.lstrip(" ")
        if content.strip() in ("", "---") or content.startswith("%"):
            continue
        indent = len(line) - len(content)
        if root_indent is None:
            # The line scanner only recognizes block mapping keys. Include
            # flow documents conservatively, even when spread over many lines.
            if content.startswith(("{", "--- ")):
                return True
            root_indent = indent
        # A sequence under on: can share the root mapping's indentation.
        if indent == root_indent and not content.startswith("-"):
            in_on = re.match(r"""(?:on|"on"|'on')\s*:""", content) is not None
            saw_on = saw_on or in_on
        if in_on and re.search(r"\bworkflow_call\b", line):
            return True
    # Only exclude a workflow when we recognized its trigger section.
    return not saw_on


def paths():
    for d in args.dirs:
        for root, subdirs, files in os.walk(d):
            subdirs.sort()
            for name in sorted(files):
                if name.endswith((".md", ".yml", ".yaml")):
                    yield os.path.join(root, name)
    yield from args.file
    for directory in args.shared_dir:
        found = False
        try:
            names = sorted(os.listdir(directory))
        except OSError as exc:
            print(f"ERR\t{directory} — {exc.strerror}")
            continue
        for name in names:
            if not name.endswith((".yml", ".yaml")):
                continue
            path = os.path.join(directory, name)
            try:
                with open(path, encoding="utf-8-sig") as workflow:
                    if has_workflow_call(workflow):
                        found = True
                        yield path
            except OSError as exc:
                print(f"ERR\t{path} — {exc.strerror}")
        if not found:
            print(f"ERR\t{directory}: no reusable workflow found")


used = set()
count = 0
saw_team_release = False
for path in paths():
    path = path.replace(os.sep, "/")
    if path.startswith("./"):
        path = path[2:]
    try:
        f = open(path, encoding="utf-8")
    except OSError as exc:
        print(f"ERR\t{path} — {exc.strerror}")
        continue
    with f:
        for n, line in enumerate(f, 1):
            text = line.rstrip("\r\n")
            for t in tag_ref_re.finditer(text):
                print(f'ERR\t{path}:{n} {t.group(0)} — tag reference; write "<action> vN（SHA 見 elf-stack 3.5）" or pin the SHA')
            m = uses_re.match(text)
            if not m:
                a = any_uses_re.match(text)
                if a and not a.group(1).strip("'\"").startswith(("./", "docker://")):
                    print(f"ERR\t{path}:{n} uses: line could not be parsed — expected <action>@<40-char sha> # <version>")
                continue
            action, ref, rest = m.groups()
            if action.startswith(("./", "docker://")):
                continue
            if team_release_re.fullmatch(text):
                saw_team_release = True
                continue
            count += 1
            loc = f"{path}:{n}"
            if not sha_re.match(ref):
                print(f"ERR\t{loc} uses {action}@{ref} — not a 40-char commit SHA")
                continue
            c = comment_re.match(rest)
            if not c:
                print(f"ERR\t{loc} uses {action}@{ref} — missing '# <version>' comment")
                continue
            if not table:
                continue
            tv = table.get((action, ref))
            if tv is None:
                print(f"ERR\t{loc} {action}@{ref} — not in the elf-stack pin table")
                continue
            used.add((action, ref))
            if c.group(1) != tv:
                print(f"ERR\t{loc} {action} comment '{c.group(1)}' != pin table version '{tv}'")
for (action, ref), tv in sorted(table.items()):
    if (action, ref) not in used:
        print(f"WARN\t{action} {tv} is in the pin table but no elf-* file uses it")
if count == 0 and not saw_team_release:
    print("ERR\tno uses: lines found in elf-* skills — discovery is broken")
print(f"COUNT\t{count}")
