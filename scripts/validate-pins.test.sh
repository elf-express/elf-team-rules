#!/usr/bin/env bash
set -euo pipefail

fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
skill="$fixture/elf-zz"
template="$skill/templates/a.yml"
mkdir -p "$skill/templates"
team=elf-express/elf-team-rules
workflow="$team/.github/workflows/docs-publish.yml@release"
checkout=actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09

scan() {
    scan_pins "$@" "$skill"
}

scan_pins() {
    output=$(python3 scripts/validate-pins.py stack/elf-stack/SKILL.md "$@")
    errors=$(awk -F '\t' '$1 == "ERR" {print $2}' <<< "$output")
    count=$(awk -F '\t' '$1 == "COUNT" {print $2}' <<< "$output")
}

expect() {
    if [[ $count != "$1" || $errors != "$2" ]]; then
        printf 'FAIL %s\nExpected COUNT=%s ERR=%s\nActual COUNT=%s ERR=%s\n' \
            "$name" "$1" "$2" "$count" "$errors" >&2
        exit 1
    fi
}

name='P01 allows team reusable workflow at release'
printf 'uses: %s\n' "$workflow" "$checkout # v5.1.0" > "$template"
scan
expect 1 ''
printf '  - uses: %s # shared\n' "\"$workflow\"" "'${workflow%.yml@release}.yaml@release'" > "$template"
scan
expect 0 ''
printf 'uses: %s\n' "$workflow extra" "$workflow\"oops" > "$template"
scan
expect 2 "$template:1 uses $workflow — not a 40-char commit SHA
$template:2 uses $workflow — not a 40-char commit SHA"
printf 'PASS %s\n' "$name"

reject() {
    name=$1
    printf 'uses: %s\n' "$2" > "$template"
    scan
    expect 1 "$template:1 uses $2 — not a 40-char commit SHA"
    printf 'PASS %s\n' "$name"
}

reject 'P02 rejects another repo' 'elf-express/other-repo/.github/workflows/x.yml@release'
reject 'P03 rejects dev' "$team/.github/workflows/x.yml@dev"
reject 'P04 rejects team actions' "$team/.github/actions/x@release"
reject 'P05 rejects checkout at release' 'actions/checkout@release'

name='P06 --file checks the shared workflow'
shared="$fixture/docs-publish.yml"
missing="$fixture/missing.yml"
printf 'uses: %s # v5.1.0\n' "$checkout" > "$template"
printf 'steps:\n  - uses: actions/checkout@v5\n' > "$shared"
scan --file "$shared" --file "$missing"
if [[ $errors != *"$missing"* || $errors != *"$shared:2 uses actions/checkout@v5 — not a 40-char commit SHA"* || $count != 2 ]]; then
    printf 'FAIL %s\nCOUNT=%s ERR=%s\n' "$name" "$count" "$errors" >&2
    exit 1
fi
printf 'PASS %s\n' "$name"

name='P07 unchanged behaviour'
printf 'uses: %s\n' './local-action' 'docker://alpine:3' "$checkout" > "$template"
scan
expect 1 "$template:3 uses $checkout — missing '# <version>' comment"
printf 'PASS %s\n' "$name"

name='P08 SKILL.md code block'
rm "$template"
scan
expect 0 'no uses: lines found in elf-* skills — discovery is broken'
printf '%s\n' '```yaml' "      uses: $workflow" '```' > "$skill/SKILL.md"
scan
expect 0 ''
printf 'PASS %s\n' "$name"

name='P09 repo workflow is pinned'
scan_pins --file .github/workflows/docs-publish.yml
if [[ -n $errors || $count -lt 3 ]]; then
    printf 'FAIL %s\nCOUNT=%s ERR=%s\n' "$name" "$count" "$errors" >&2
    exit 1
fi
printf 'PASS %s\n' "$name"

name='P10 --shared-dir checks every reusable workflow'
workflows="$fixture/workflows"
mkdir "$workflows"
printf 'on:\n  workflow_call:\nsteps:\n  - uses: actions/checkout@v5\n' > "$workflows/shared.yaml"
printf 'on: push\nsteps:\n  - uses: actions/checkout@v5\n' > "$workflows/push.yml"
printf 'on: push # workflow_call\nsteps:\n  - uses: actions/checkout@v5\n' > "$workflows/comment.yml"
cat > "$workflows/plain.yml" <<'YAML'
name: What's new # don't enable workflow_call
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
YAML
cat > "$workflows/tag.yml" <<'YAML'
on: {push: {branches: ["issue#123"]}, workflow_call: {}}
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
YAML
cat > "$workflows/quoted.yml" <<'YAML'
name: "workflow_call"
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
YAML
cat > "$workflows/block.yml" <<'YAML'
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo workflow_call
      - uses: actions/checkout@v5
YAML
cat > "$workflows/quoted-trigger.yml" <<'YAML'
on: "workflow_call"
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
YAML
scan --shared-dir "$workflows"
expect 3 "$workflows/quoted-trigger.yml:6 actions/checkout@v5 — tag reference; write \"<action> vN（SHA 見 elf-stack 3.5）\" or pin the SHA
$workflows/quoted-trigger.yml:6 uses actions/checkout@v5 — not a 40-char commit SHA
$workflows/shared.yaml:4 actions/checkout@v5 — tag reference; write \"<action> vN（SHA 見 elf-stack 3.5）\" or pin the SHA
$workflows/shared.yaml:4 uses actions/checkout@v5 — not a 40-char commit SHA
$workflows/tag.yml:6 actions/checkout@v5 — tag reference; write \"<action> vN（SHA 見 elf-stack 3.5）\" or pin the SHA
$workflows/tag.yml:6 uses actions/checkout@v5 — not a 40-char commit SHA"
printf 'PASS %s\n' "$name"

name='P11 --shared-dir without a reusable workflow fails'
rm "$workflows/shared.yaml" "$workflows/tag.yml" "$workflows/quoted-trigger.yml"
rm "$workflows/push.yml" "$workflows/comment.yml" "$workflows/plain.yml"
scan --shared-dir "$workflows"
expect 0 "$workflows: no reusable workflow found"
printf 'PASS %s\n' "$name"

name='P12 --shared-dir counts both reusable workflows'
cat > "$workflows/first.yml" <<YAML
name: Publish
on:
  workflow_call:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: $checkout # v5.1.0
YAML
sed 's/^/  /' "$workflows/first.yml" > "$workflows/second.yml"
scan --shared-dir "$workflows"
expect 2 ''
printf 'PASS %s\n' "$name"

variants="$fixture/variants"
mkdir "$variants"
cat > "$variants/P13.yml" <<'YAML'
{on: workflow_call, jobs: {test: {runs-on: ubuntu-latest, steps: [{uses: actions/checkout@v5}]}}}
YAML
cat > "$variants/P14.yml" <<'YAML'
{
  "on": {workflow_call: {}},
  jobs: {test: {runs-on: ubuntu-latest, steps: [{uses: actions/checkout@v5}]}}
}
YAML
printf '\357\273\277' > "$variants/P15.yml"
sed '1d' "$workflows/first.yml" >> "$variants/P15.yml"

failed=0
for case_id in P13 P14 P15; do
    name="$case_id --shared-dir checks reusable workflow"
    dir="$fixture/$case_id"
    mkdir "$dir"
    cp "$workflows/first.yml" "$dir/first.yml"
    cp "$variants/$case_id.yml" "$dir/second.yml"
    scan --shared-dir "$dir"
    if [[ $case_id == P15 ]]; then
        (expect 2 '') || { failed=1; continue; }
    else
        line=1
        if [[ $case_id == P14 ]]; then line=3; fi
        (expect 1 "$dir/second.yml:$line actions/checkout@v5 — tag reference; write \"<action> vN（SHA 見 elf-stack 3.5）\" or pin the SHA") || { failed=1; continue; }
    fi
    printf 'PASS %s\n' "$name"
done
exit "$failed"
