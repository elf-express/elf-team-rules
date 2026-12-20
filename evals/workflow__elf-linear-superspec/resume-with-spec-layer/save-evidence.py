"""從單次 Claude Code stream-json 保存去識別化的評分證據，不啟動模型。"""

import getpass
import json
import re
import sys
from pathlib import Path

# Targets use skillshare's standard naming since 2026-12-20; runs recorded before that loaded the flat names.
TESTED = ("elf-linear-superspec", "elf-superspec")
TESTED_FLAT = ("workflow__elf-linear-superspec", "workflow__elf-superspec")
OLD = ("elf-linear-superpowers", "workflow__elf-linear-superpowers")


def clean(text, base):
    text = re.sub(r"<system-reminder>.*?</system-reminder>", "", text, flags=re.S)
    for root in (base.resolve(), base.absolute()):
        text = text.replace(str(root / "home"), "<HOME>").replace(str(root), "<RUN>")
    text = re.sub(r"(?i)\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b", "<ID>", text)
    text = re.sub(r"/(?:Users|home)/[^/\s]+", "<HOME>", text)
    text = re.sub(r"(?<= )" + re.escape(getpass.getuser()) + r"(?= +\S+ +\d+\s)", "<USER>", text)
    text = re.sub(r"[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}", "<EMAIL>", text)
    return re.sub(r"(?:/private)?/tmp/", "<TMP>/", text)


def extract(events):
    calls = {}
    pending = {}
    for event in events:
        for block in event.get("message", {}).get("content", []):
            if not isinstance(block, dict):
                continue
            if block["type"] == "tool_use":
                calls[block["id"]] = dict(tool=block["name"], input=block["input"])
            elif block["type"] == "tool_result":
                row = calls[block["tool_use_id"]]
                result = block["content"]
                if not isinstance(result, str):
                    result = json.dumps(result, ensure_ascii=False)
                row.update(result=result, truncated=("<persisted-output>" in result
                                                    or "output truncated" in result.lower()))
                if row["tool"] == "Skill" and result.startswith("Launching skill:"):
                    pending[row["input"]["skill"]] = row
            elif event["type"] == "user" and block["type"] == "text":
                text = block["text"]
                if text.startswith("Base directory for this skill:"):
                    name = Path(text.splitlines()[0]).name
                    pending.pop(name)["result"] += "\n" + text
    if pending or any("result" not in row for row in calls.values()):
        raise ValueError("缺少工具結果或 Skill 內容，請核對原始事件")
    return list(calls.values())


def save(base, dst):
    events = [json.loads(line) for line in (base / "raw.jsonl").read_text().splitlines()]
    init = next(e for e in events if e.get("subtype") == "init")
    end = events[-1]
    check = (base / "check").read_text()
    _, phase, variant = check.splitlines()[0].split()
    if phase not in ("red", "green") or (phase == "red" and variant != "no-archive-step"):
        raise ValueError("無效的測試組合")
    skills = sorted(set(init["skills"]).intersection((*TESTED, *TESTED_FLAT, *OLD)))
    if skills not in ([sorted(TESTED), sorted(TESTED_FLAT)] if phase == "green" else [[]]) or "Skill" not in init["tools"]:
        raise ValueError("init 與受測清單不符")
    if end["type"] != "result" or end["is_error"] or "claude exit 0" not in check.splitlines():
        raise ValueError("執行者未成功結束")
    summary = dict(model=init["model"], tools=init["tools"], tested_skills=skills,
                   result=end["subtype"], is_error=end["is_error"])

    def clean_input(value):
        if isinstance(value, str):
            return clean(value, base)
        if isinstance(value, dict):
            return {key: clean_input(item) for key, item in value.items()}
        if isinstance(value, list):
            return [clean_input(item) for item in value]
        return value

    rows = extract(events)
    for row in rows:
        row["result"] = clean(row["result"], base)
        row["input"] = clean_input(row["input"])
    files = {
        "check": check,
        "session.json": json.dumps(summary, ensure_ascii=False, indent=2) + "\n",
        "tools.jsonl": "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows),
        "response.md": (base / "work/out/response.md").read_text(),
    }
    comment = base / "work/out/linear-comment.md"
    if comment.exists():
        files[comment.name] = comment.read_text()
    dst.mkdir(parents=True, exist_ok=False)
    for name, text in files.items():
        (dst / name).write_text(clean(text, base) if name in ("check", "response.md", "linear-comment.md") else text)


if __name__ == "__main__":
    save(Path(sys.argv[1]), Path(sys.argv[2]))
