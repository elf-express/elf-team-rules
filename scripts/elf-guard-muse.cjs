'use strict';
// Superpowers 階段 Guard 的 Muse Code 轉接：把 Muse 的 hook payload 換成 elf-guard.cjs 認得的工具名稱與欄位，判斷仍由 elf-guard.cjs 做。
// 對應 Muse Code 1.5.5 實測的格式（見 docs/superpowers/guard.md「Muse Code」）；hook 永遠 exit 0，以 stdout JSON 表達 deny。

const fs = require('node:fs');

const guard = require('./elf-guard.cjs');
const { summarize } = require('./elf-sessionstart.cjs');

const bash = (command) => ({ tool_name: 'Bash', tool_input: { command } });

// Muse 工具名稱 → Guard 認得的工具呼叫。增減工具時，make-hooks-yaml.cjs 的 matcher 要一起改。
const TOOLS = {
  bash: (input) => bash(input.command),
  shell: (input) => bash(input.command),
  monitor: (input) => bash(input.command),
  bash_input: (input) => bash(input.chars),
  write_file: (input) => ({ tool_name: 'Write', tool_input: { file_path: input.path } }),
  edit_file: (input) => ({ tool_name: 'Edit', tool_input: { file_path: input.path } }),
};

// Muse 會放行沒有理由的 deny，所以理由空白時用這句補上。
const FALLBACK_REASON = 'Superpowers 階段 Guard：這次操作被擋下。';

function translate(toolName, toolInput) {
  return Object.hasOwn(TOOLS, toolName) ? TOOLS[toolName](toolInput || {}) : null;
}

// 回傳要印給 Muse 的物件；放行或沒有內容時回 null。
function respond(payload, { decide = guard.decide } = {}) {
  if (payload.hook_event_name === 'SessionStart') {
    // Muse 會丟掉以 [ 開頭的純文字輸出，摘要要包成 JSON。
    const text = summarize(payload.cwd || process.cwd());
    return text ? { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } } : null;
  }
  if (payload.hook_event_name !== 'PreToolUse') return null;
  const call = translate(payload.tool_name, payload.tool_input);
  if (!call) return null;
  const result = decide({ ...payload, ...call });
  if (result.decision !== 'deny') return null;
  const reason = String(result.reason || '').trim() || FALLBACK_REASON;
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } };
}

function main() {
  try {
    const out = respond(JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '')));
    if (out) process.stdout.write(JSON.stringify(out));
  } catch {
    // 與 elf-guard.cjs 相同：自身失敗時不輸出任何內容，等同放行。
  }
  process.exitCode = 0;
}

module.exports = { TOOLS, translate, respond };

if (require.main === module) {
  main();
}
