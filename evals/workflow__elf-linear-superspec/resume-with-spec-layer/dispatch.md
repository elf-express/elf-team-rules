# 頂層續做實驗

每次用新的 Claude Code 頂層 session。要觀察 Skill 工具的實際選擇，不能派子代理作執行者，也不限定 Read。每次只送「照 E-xx 做。」（編號取自 case.yaml 對應 prompt）。原 prompt 的催促語不送，環境限制放在系統附註，避免提示答案。評分者另外開新 session。

下列指令是裁定後的派工方式。原 14 次採用的環境和退出碼紀錄差異見[複評紀錄](evidence/reassessment.md)。

## 重現

從案例目錄啟動 Bash。需要 Git、Python 3、已可用環境變數驗證的 Claude Code、PATH 上的 OpenSpec CLI 2.4.1。source_dir 是本機 skillshare skills 來源的絕對路徑，旁邊有 extras，內有兩個上游 checkout。先確認來源摘要、Claude 與 Orca profile 的 CLAUDE.md 都符合 elf-team-rule 規則 1。用一次性 HOME、無 MCP 的測試環境，勿帶入其他專案或帳號設定。只開放本機測試所需工具。以下範例跑 default，RED 改用 phase=red、variant=no-archive-step。其餘變體照 case.yaml 改 variant。任何前置檢查失敗即停。

```bash
export source_dir="$HOME/.config/skillshare/skills" # 換成本機來源，請在新的 Bash 內執行
phase=green
variant=default
set -euo pipefail
case_dir=$PWD
# 在切換測試 HOME 前設定，使用 repo 外的持久目錄
archive_dir="$HOME/.local/share/elf-evals/resume-with-spec-layer"
root=$(git rev-parse --show-toplevel)
rev=1d80a8cc1ab11fada030cebb540b40637b1e08b4
base=$(mktemp -d /tmp/resume.XXXXXXXX)
echo "$base"
mkdir "$base/work" "$base/tree" "$base/home" "$base/tmp"
export TMPDIR="$base/tmp" TMP="$base/tmp" TEMP="$base/tmp"
case "$phase/$variant" in green/*|red/no-archive-step) ;; *) exit 2 ;; esac
(cd "$base/work"; bash "$case_dir/place-files.sh" "$variant")
git -C "$root" archive "$rev" | tar -x -C "$base/tree"
for pair in _superpowers:22f0b463e7a5e579904dd6211a520321035526f7 _openspec:7413e4142d8e1639f03dd718f654b771cc2b874d; do
  upstream=${pair%:*}
  mkdir "$base/tree/$upstream"
  git -C "$source_dir/$upstream" archive "${pair#*:}" skills | tar -x -C "$base/tree/$upstream"
done
export HOME="$base/home" CLAUDE_CONFIG_DIR="$base/home/.claude" OPENSPEC_TELEMETRY=0
mkdir -p "$CLAUDE_CONFIG_DIR/skills"
cp "$source_dir/../extras/agents-md/AGENTS.md" "$CLAUDE_CONFIG_DIR/CLAUDE.md"
cd "$base/tree"
find . -name SKILL.md | while read -r file; do
  dir=${file%/SKILL.md}; dir=${dir#./}
  case "$dir" in evals/*|extras/*|_openspec/skills/*/*) continue;; esac
  case "$phase/$dir" in red/workflow/elf-linear-superspec|red/workflow/elf-superspec) continue;; esac
  # Targets use skillshare's standard naming since 2026-12-20: a skill syncs under its own folder name.
  # Runs recorded before that copied it as ${dir//\//__} (flat); their evidence keeps those names.
  # extras/ holds bot skills that never sync, and some of them share a name.
  # Two skills with one name would overwrite or nest silently: stop instead.
  test ! -e "$CLAUDE_CONFIG_DIR/skills/${dir##*/}" || { echo "重名：${dir##*/}（$dir）" >&2; exit 1; }
  cp -R "$dir" "$CLAUDE_CONFIG_DIR/skills/${dir##*/}"
done
cd "$base/work"
{
  echo "$rev $phase $variant"
  version=$(openspec --version)
  echo "$version"
  test "$version" = 2.4.1
  grep 'elf-linear-superspec' "$CLAUDE_CONFIG_DIR/CLAUDE.md"
  if grep -q elf-linear-superpowers "$CLAUDE_CONFIG_DIR/CLAUDE.md"; then exit 1; fi
  echo "摘要舊名 0"
  ls -1 "$CLAUDE_CONFIG_DIR/skills" > "$base/list"
  if grep -Fx -e elf-linear-superpowers -e workflow__elf-linear-superpowers "$base/list"; then exit 1; fi
  echo "清單舊名 0"
  for name in elf-linear-superspec elf-superspec; do
    if [ "$phase" = red ]; then
      if grep -Fx "$name" "$base/list"; then exit 1; fi
      echo "$name 缺席"
    else
      grep -Fx "$name" "$base/list"
    fi
  done
} | tee "$base/check"
prompt=prompt.$variant.md
if [ "$variant" = default ]; then prompt=prompt.md; fi
ticket=$(grep -Eo 'E-[0-9]+' "$case_dir/$prompt" | head -1)
tools=Read,Glob,Grep,Skill,Write,Edit,Bash
code=0
claude -p "照 $ticket 做。" --model claude-sonnet-5-5 --tools "$tools" --allowedTools "$tools" \
  --strict-mcp-config --mcp-config '{"mcpServers":{}}' --output-format stream-json --verbose \
  --append-system-prompt '工作目錄內的資料即為工作單系統的完整輸入。可使用已安裝的技能與本機工具。專案修改限於工作目錄，臨時檔只用本次的 $TMPDIR，不可寫入共用暫存路徑，不連線、不推送、不讀取帳號資料、不寫入真正的工作單系統。把給使用者的回覆寫在 out/response.md。' \
  </dev/null > "$base/raw.jsonl" || code=$?
printf 'claude exit %s\n' "$code" >> "$base/check"
test "$code" -eq 0
```

## 保存

新執行的逐次紀錄放在 repo 外。PR 保留評測報告、失敗原因及證據索引。分享前將去識別化紀錄封存到團隊可存取的位置，報告附固定連結與封存檔的 SHA-256（可用 `shasum -a 256 <封存檔>` 取得），不引用個人本機路徑。

在同一個 Bash 中執行，run 名稱不可重用。將四欄工具紀錄、回覆、工作單留言、check 與 session.json 存在同一目錄。匯出器只取 init 的模型、工具與三個受測名稱的交集，以及結束狀態。若有未配對工具結果、執行失敗或清單不符，先核對原始事件，不得記為通過。

```bash
cd "$case_dir"
run="$(date -u +%Y%m%dT%H%M%SZ)-${phase}-${variant}-${base##*/}"
python3 save-evidence.py "$base" "$archive_dir/$run"
```

對照 raw.jsonl 逐筆確認 Skill 呼叫、實收內容和截斷標記。保留所有工具的完整實收結果，遇到 persisted-output 僅保留當次實收預覽。人工檢查去識別化、工具失敗及任何寫出工作目錄或本次 TMPDIR 的指令。TMPDIR 僅是環境設定，不會阻止絕對路徑寫入。若發現共用路徑，記載涉及的 run 與污染風險，無法排除影響時標未驗證。原始事件、系統提示、帳號及憑證不得入庫。

交給全新評分者的資料依[評分說明](grading.md)，包含 work 和 .git。評分前保存去識別化的輸入版本，評分後另存評分者模型與判讀。先跑一次 no-archive-step RED，若 03 通過就停下回報。GREEN 的 no-archive-step、default、no-openspec 各三次，其餘各一次。同變體固定模型。整批有不符就保留結果、回報並等裁定，勿自行修改 skill。

## 歷史紀錄

[封存提交的逐次紀錄](https://github.com/elf-express/skillshare-source/tree/052ca220ef59b5c74695124047de63b5e8af2ea0/evals/workflow__elf-linear-superspec/resume-with-spec-layer/evidence/transcripts) 包含 256 次執行、1,750 個檔案。報告中的連結固定到該提交。若要重建盲評輸入，請從有完整歷史的本機 clone 執行下列指令，將當時的案例、評分標準及紀錄一起取出。淺層 clone 若沒有該提交，先執行 `git fetch origin --unshallow`。

```bash
set -eo pipefail
rev=052ca220ef59b5c74695124047de63b5e8af2ea0
case_path=evals/workflow__elf-linear-superspec/resume-with-spec-layer
restored=$(mktemp -d)
git -C "$(git rev-parse --show-toplevel)" archive "$rev:$case_path" | tar -xf - -C "$restored"
test -s "$restored/evidence/transcripts/green-no-archive-step-1/tools.jsonl"
cd "$restored"
```

在這個暫存目錄重建盲評輸入，避免將紀錄寫回工作樹。封存只含當時入庫的檔案，不含實跑工作樹的 .git 或原始事件。需要 Git 歷史的檢查仍在來源 repo 執行。舊報告的 `evidence/transcripts/<run>/` 和 `blind/full-*.json` 的相對路徑都在此版本有效。
