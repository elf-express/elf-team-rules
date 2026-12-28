'use strict';
// Superpowers 核准憑證建立器：依 AI 從 Linear 或 Multica 讀出的 Plan 描述與留言，判斷核准留言、計算 Plan 內容雜湊，
// 並建立（create）、驗證（verify）、撤回（revoke）單一 Plan 的核准憑證。
// 留言同時接受 Linear 形狀（body／createdAt／author.id）與 Multica CLI 形狀（content／created_at／author_id）。
// 用法：node elf-approval.cjs create|verify --plan E-<N> --input <json>
//       node elf-approval.cjs revoke --plan E-<N> [--reason <文字>]
// exit 0＝成功、1＝驗證不通過、2＝參數錯誤。只用同步 fs 與 crypto，不啟動子行程、不連網路。

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { URL } = require('node:url');

const {
  APPROVER_IDS,
  HUMAN_APPROVER_IDS,
  CREDENTIAL_FIELDS,
  CREDENTIAL_OPTIONAL_FIELDS,
  NO_SPEC,
  PLAN_HASH_VERSION,
  readCredential,
} = require('./elf-guard.cjs');

const TICKET_RE = /^E-\d+$/;
// 憑證欄位值不得含換行、# 與引號：單層 YAML 的行級解析會把它們讀成別的意思。
const SAFE_VALUE_RE = /^[^\r\n#"']+$/;

const FENCE_RE = /^[ \t]*```/;
const CHECKED_RE = /^([ \t]*)- \[[xX]\]/;
const ISSUE_TAG_RE = /<issue\b[^>]*?\bid="([^"]*)"[^>]*>/g;
// Markdown 連結的網址部分：`](https://…)` 或 `](<https://…>)`。
const MD_LINK_URL_RE = /\]\((<?)(https?:\/\/[^)\s<>]+)(>?)\)/g;
// Linear 自動產生的 issue 連結：`[E-<n>](https://linear.app/elf-express/issue/E-<n>/…)` 或 `](<https://…>)`。
// 只認 https 的 elf-express issue 連結；圖片語法 `![…]` 與跳脫的 `\[…]` 不是自動連結，目標網址交給 isLinearIssueUrl 驗證。
const LINEAR_ISSUE_LINK_RE = /(?<![!\\])\[(E-\d+)\]\((<?)(https:\/\/linear\.app\/[^)\s<>]+)(>?)\)/g;
// 區塊層級的字面上下文（fenced code、indented code、HTML 字面區塊）與 inline code span。
const FENCE_OPEN_RE = /^(`{3,}|~{3,})/;
const FENCE_CLOSE_RE = /^[ \t]*(`{3,}|~{3,})[ \t]*$/;
const LIST_MARKER_RE = /^([ \t]*)([-+*]|\d{1,9}[.)])([ \t]+|$)/;
const HEADING_RE = /^[ \t]{0,3}#{1,6}(?:[ \t]|$)/;
const SETEXT_HEADING_RE = /^[ \t]{0,3}(?:=+|-+)[ \t]*$/;
const THEMATIC_BREAK_RE = /^[ \t]{0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
// HTML 註解結尾：`-->` 與 HTML 規格允許的 `--!>` 都算。
const HTML_COMMENT_END_RE = /--!?>/;
// CommonMark HTML block type 6/7：區塊標籤或整行的完整開／關標籤，內容到空行為止。
const HTML_BLOCK_TAG_RE = /^<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:[ \t]|\/?>|$)/i;
const HTML_COMPLETE_TAG_RE = /^(?:<[A-Za-z][A-Za-z0-9-]*(?:[ \t][^<>]*)?\/?>|<\/[A-Za-z][A-Za-z0-9-]*[ \t]*>)[ \t]*$/;
// slug 驗證禁止的殼層與 URL 結構字元；反覆解 percent-encoding 後每一層都要檢查。
const LINEAR_SLUG_FORBIDDEN_RE = /[\s\\\/?#`$'"(){}\[\]<>;&|!*^]/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f-\u009f]/;
const MODIFIED_RE = /^計畫已修改 v(\d+)/;
const REVOKED_RE = /^核准撤回/;
const APPROVED_RE = /^計畫已核准(?: v(\d+))?（(\d{4}-\d{2}-\d{2})，審計員：([^）\n]+)）/;
// Eddie 本人的簡寫核准：整則只有「計畫已核准」或「計畫已核准 vN」，可帶句號，可再接一行「執行方式：…」。
const BARE_APPROVED_RE = /^計畫已核准(?: v(\d+))?[。.]?[ \t]*(?:\n執行方式：[^\n]+)?\s*$/;
// multica 輸入框「決議」下拉送出的那一行，整行只能是這幾個字；核准的是留言當下的最新版。
const DECISION_APPROVED_RE = /^決議：核准執行[ \t]*$/m;

// 留言時間換成台北日期（UTC+8），當簡寫核准的核准日。
function taipeiDate(createdAt) {
  return new Date(Date.parse(createdAt) + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// 把網址裡的 percent-encoding 解回原字元；保留字元（%2F、%23 等）照 decodeURI 規則不解，編碼壞掉時原樣回傳。
function decodeUrl(url) {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

// slug 只允許單一路徑段；反覆解 percent-encoding 後不得含路徑分隔、query／fragment、控制字元、
// 殼層替換字元（反引號、`$`、`;`、括號等），也不得是 dot-segment（避免雙重編碼的 `%252e%252e`
// 之類在伺服器解碼後變成 `..`）。中文與 percent-encoding slug 仍照常接受。
function isValidLinearIssueSlug(slug) {
  if (slug === '') return true;
  let decoded = slug;
  for (let i = 0; i < 3; i += 1) {
    if (decoded === '.' || decoded === '..') return false;
    if (LINEAR_SLUG_FORBIDDEN_RE.test(decoded) || CONTROL_CHAR_RE.test(decoded)) return false;
    if (!decoded.includes('%')) return true;
    let next;
    try {
      next = decodeURIComponent(decoded);
    } catch {
      return false;
    }
    if (next === decoded) return false;
    decoded = next;
  }
  return false;
}

// 用 URL 解析器驗證 Linear issue 連結：解析後的 team、issue 單號要與連結文字相同，且不允許多餘路徑段、
// dot-segment（含 percent-encoded）、query 或 fragment；避免換掉實際目標卻仍正規化成同一個 E-<n>。
function isLinearIssueUrl(url, issueId) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'linear.app' || parsed.port !== ''
    || parsed.username !== '' || parsed.password !== '' || parsed.search !== '' || parsed.hash !== '') return false;
  const segments = parsed.pathname.split('/');
  if (segments[0] !== '' || segments[1] !== 'elf-express' || segments[2] !== 'issue' || segments[3] !== issueId) return false;
  if (segments.length === 4) return true;
  if (segments.length !== 5) return false;
  return isValidLinearIssueSlug(segments[4]);
}

// Linear issue 自動連結正規化成與純文字 E-<n> 相同：只認連結文字與解析後網址編號相同的 elf-express issue 連結，
// angle 網址與 slug（含 percent-encoding）不影響；非 issue、編號不同或目標有問題的連結原樣留給 Markdown 連結規則。
function normalizeLinearIssueLinks(text) {
  return text.replace(LINEAR_ISSUE_LINK_RE, (match, linkText, open, url, close) => {
    if ((open === '<') !== (close === '>')) return match;
    if (!isLinearIssueUrl(url, linkText)) return match;
    return linkText;
  });
}

// 從 startColumn 起算 tab 對齊 4 欄後的欄數；leadingColumns 是從行首起算的縮排欄數。
function advanceColumns(ws, startColumn) {
  let cols = startColumn;
  for (const ch of ws) cols = ch === '\t' ? cols + 4 - (cols % 4) : cols + 1;
  return cols;
}

function leadingColumns(ws) {
  return advanceColumns(ws, 0);
}

function leadingColumnsFrom(ws, startColumn) {
  return advanceColumns(ws, startColumn) - startColumn;
}

// 去掉行首相對於容器的 columns 欄縮排，回傳容器內的內容；tab 跨過容器邊界時補回剩餘空白。
function stripContainerIndent(content, columns, startColumn) {
  let col = 0;
  let i = 0;
  while (i < content.length && col < columns) {
    const ch = content[i];
    if (ch !== ' ' && ch !== '\t') break;
    if (ch === ' ') {
      col += 1;
      i += 1;
    } else {
      const width = 4 - ((startColumn + col) % 4);
      if (col + width > columns) {
        const leftover = col + width - columns;
        return ' '.repeat(leftover) + content.slice(i + 1);
      }
      col += width;
      i += 1;
    }
  }
  return content.slice(i);
}

// 判斷是否為 fenced code 的開啟行；只接受相對於目前清單容器縮排 0–3 欄的 fence。
function fenceOpening(line, containerIndent, startColumn) {
  const lead = /^[ \t]*/.exec(line)[0];
  if (leadingColumnsFrom(lead, startColumn) > containerIndent + 3) return null;
  const rest = line.slice(lead.length);
  const m = FENCE_OPEN_RE.exec(rest);
  if (!m) return null;
  // CommonMark：反引號 fence 的 info string 不得含反引號，否則不是 fence（可能是跨行 inline code span）。
  if (m[1][0] === '`' && rest.slice(m[1].length).includes('`')) return null;
  return { char: m[1][0], len: m[1].length };
}

// 關閉 fence 的縮排同樣只允許相對於 fence 容器 0–3 欄；更深的縮排是 code 內容。
function isFenceClosing(line, fence, startColumn) {
  const lead = /^[ \t]*/.exec(line)[0];
  if (leadingColumnsFrom(lead, startColumn) > fence.allowedIndent) return false;
  const m = FENCE_CLOSE_RE.exec(line);
  return Boolean(m) && m[1][0] === fence.char && m[1].length >= fence.len;
}

// 逐一剝除行首 blockquote 標記（最多 maxDepth 層），回傳剩下的內容、實際剝除層數與內容起始欄。
// 標記後可接一個空白；若是 tab 只消耗一欄，其餘欄數轉成空白留在內容開頭。
function peelBlockquotes(line, allowedFirst, maxDepth) {
  let content = line;
  let depth = 0;
  let allowed = allowedFirst;
  let startColumn = 0;
  while (depth < maxDepth) {
    const m = /^([ \t]*)>/.exec(content);
    if (!m) break;
    const leadWidth = leadingColumnsFrom(m[1], startColumn);
    if (leadWidth > allowed) break;
    const afterMarker = startColumn + leadWidth + 1;
    content = content.slice(m[0].length);
    if (content.startsWith(' ')) {
      content = content.slice(1);
      startColumn = afterMarker + 1;
    } else if (content.startsWith('\t')) {
      const tabEnd = afterMarker + (4 - (afterMarker % 4));
      const leftover = tabEnd - (afterMarker + 1);
      content = ' '.repeat(leftover) + content.slice(1);
      startColumn = afterMarker + 1;
    } else {
      startColumn = afterMarker;
    }
    depth += 1;
    allowed = 3;
  }
  return { content, depth, startColumn };
}

// 判斷行首是否開啟 CommonMark HTML 字面區塊；close 為 null 表示到空行為止。
// interrupts 表示 type 1–6 可打斷段落；type 7（整行完整標籤）不能打斷段落。
function htmlBlockStart(content) {
  const s = content.replace(/^[ \t]*/, '');
  if (s.startsWith('<!--')) return { close: HTML_COMMENT_END_RE, interrupts: true };
  const raw = /^<(pre|script|style|textarea)(?:[\s>]|$)/i.exec(s);
  if (raw) return { close: new RegExp(`</${raw[1]}\\s*>`, 'i'), interrupts: true };
  if (s.startsWith('<?')) return { close: /\?>/, interrupts: true };
  if (s.startsWith('<![CDATA[')) return { close: /\]\]>/, interrupts: true };
  if (/^<![A-Z]/.test(s)) return { close: />/, interrupts: true };
  if (HTML_BLOCK_TAG_RE.test(s)) return { close: null, interrupts: true };
  if (HTML_COMPLETE_TAG_RE.test(s)) return { close: null, interrupts: false };
  return null;
}

// 判斷一行若去掉 blockquote 標記後，是否在外層容器開始一個可打斷段落的 block。
// 是的話它不能算 lazy continuation，blockquote 要結束並由外層重新解析這一行。
function outerBlockStart(line, rawIndent, outerContainer) {
  const relative = rawIndent - outerContainer;
  const inner = outerContainer > 0 ? stripContainerIndent(line, outerContainer, 0) : line;
  if (relative >= 0 && relative <= 3) {
    if (HEADING_RE.test(inner) || THEMATIC_BREAK_RE.test(inner)) return true;
    const html = htmlBlockStart(inner);
    if (html && html.interrupts) return true;
  }
  if (fenceOpening(line, outerContainer, 0)) return true;
  const marker = LIST_MARKER_RE.exec(line);
  if (marker) {
    const markerCols = leadingColumns(marker[1]);
    const restNonEmpty = line.slice(marker[0].length).trim() !== '';
    const unordered = /^[-+*]$/.test(marker[2]);
    const ordered = /^\d+/.exec(marker[2]);
    if (markerCols < outerContainer + 4 && restNonEmpty && (unordered || Number(ordered[0]) === 1)) return true;
  }
  return false;
}

// 從 from 開始找長度正好等於 runLength 的反引號序列，回傳結尾索引；找不到回 -1。
function findCodeSpanEnd(text, from, runLength) {
  let j = from;
  while (j < text.length) {
    if (text[j] !== '`') {
      j += 1;
      continue;
    }
    let k = j;
    while (k < text.length && text[k] === '`') k += 1;
    if (k - j === runLength) return k;
    j = k;
  }
  return -1;
}

// 從 text[start] 的 '<' 開始比對 CommonMark inline raw HTML（註解、PI、宣告、CDATA、開／關標籤），
// 回傳結束索引（不含）或 -1。標籤屬性內的值是字面值，不交給 Markdown 連結正規化。
function inlineHtmlTagEnd(text, start) {
  const rest = text.slice(start);
  if (rest.startsWith('<!--')) {
    const m = HTML_COMMENT_END_RE.exec(rest.slice(4));
    return m ? start + 4 + m.index + m[0].length : -1;
  }
  if (rest.startsWith('<![CDATA[')) {
    const end = rest.indexOf(']]>', 9);
    return end === -1 ? -1 : start + end + 3;
  }
  if (rest.startsWith('<?')) {
    const end = rest.indexOf('?>', 2);
    return end === -1 ? -1 : start + end + 2;
  }
  if (/^<![A-Z]/.test(rest)) {
    const end = rest.indexOf('>', 2);
    return end === -1 ? -1 : start + end + 1;
  }
  let i = 1;
  let closing = false;
  if (rest[i] === '/') {
    closing = true;
    i += 1;
  }
  if (!/[A-Za-z]/.test(rest[i] || '')) return -1;
  i += 1;
  while (i < rest.length && /[A-Za-z0-9-]/.test(rest[i])) i += 1;
  if (closing) {
    while (i < rest.length && /\s/.test(rest[i])) i += 1;
    return rest[i] === '>' ? start + i + 1 : -1;
  }
  // 開標籤：標籤名稱後只能是 '>'、'/>'，或空白後接完整 HTML 屬性語法。
  for (;;) {
    if (rest[i] === '>') return start + i + 1;
    if (rest[i] === '/' && rest[i + 1] === '>') return start + i + 2;
    if (i >= rest.length || !/\s/.test(rest[i])) return -1;
    while (i < rest.length && /\s/.test(rest[i])) i += 1;
    if (rest[i] === '>') return start + i + 1;
    if (rest[i] === '/' && rest[i + 1] === '>') return start + i + 2;
    if (!/[A-Za-z_:]/.test(rest[i] || '')) return -1;
    i += 1;
    while (i < rest.length && /[A-Za-z0-9_.:-]/.test(rest[i])) i += 1;
    let j = i;
    while (j < rest.length && /\s/.test(rest[j])) j += 1;
    if (rest[j] === '=') {
      i = j + 1;
      while (i < rest.length && /\s/.test(rest[i])) i += 1;
      const quote = rest[i];
      if (quote === '"' || quote === "'") {
        i += 1;
        while (i < rest.length && rest[i] !== quote) i += 1;
        if (i >= rest.length) return -1;
        i += 1;
      } else {
        const valueStart = i;
        while (i < rest.length && !/["'=<>`\s]/.test(rest[i])) i += 1;
        if (i === valueStart) return -1;
      }
    }
  }
}

// 在散文片段中切出 inline code span、HTML 註解與 inline raw HTML 標籤，其他部分交給 transform；
// 沒有成對結尾的反引號照 CommonMark 只是一般文字，不形成 code span。
// tagHook（選填）可把一個 inline HTML 標籤換成別的文字：回傳 { out, end } 或 null（照原樣保留）。
function transformInlineLiteral(text, transform, tagHook) {
  let out = '';
  let proseStart = 0;
  let i = 0;
  const flush = (end) => {
    if (end > proseStart) out += transform(text.slice(proseStart, end));
  };
  while (i < text.length) {
    if (text[i] === '\\' && i + 1 < text.length && /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/.test(text[i + 1])) {
      // CommonMark 反斜線跳脫 ASCII 標點；被跳脫的反引號不開啟 code span。
      i += 2;
      continue;
    }
    if (text[i] === '<') {
      const tagEnd = inlineHtmlTagEnd(text, i);
      if (tagEnd !== -1) {
        flush(i);
        const hooked = tagHook ? tagHook(text, i, tagEnd) : null;
        out += hooked ? hooked.out : text.slice(i, tagEnd);
        i = hooked ? hooked.end : tagEnd;
        proseStart = i;
        continue;
      }
    }
    if (text[i] === '`') {
      let runEnd = i;
      while (runEnd < text.length && text[runEnd] === '`') runEnd += 1;
      const closing = findCodeSpanEnd(text, runEnd, runEnd - i);
      if (closing !== -1) {
        flush(i);
        out += text.slice(i, closing);
        i = closing;
        proseStart = i;
        continue;
      }
      i = runEnd;
      continue;
    }
    i += 1;
  }
  flush(text.length);
  return out;
}

// 把描述切成 prose 與字面上下文片段（依原順序拼回等於輸入）。字面上下文包含：
// fenced code（```／~~~）、indented code（相對容器縮排 4 欄以上）、HTML 字面區塊與註解；
// prose 片段另由 transformInlineLiteral 切出 inline code span。
function splitProse(text) {
  const segments = [];
  let prose = '';
  const pushProse = () => {
    if (prose !== '') {
      segments.push({ literal: false, text: prose });
      prose = '';
    }
  };
  const pushLiteral = (raw) => {
    pushProse();
    segments.push({ literal: true, text: raw });
  };

  let fence = null;
  let htmlBlock = null;
  const listStacks = [[]];
  let prevDepth = 0;
  let paragraphOpen = false;
  let paragraphContainer = 0;
  let paragraphDepth = 0;
  let i = 0;
  while (i < text.length) {
    let end = text.indexOf('\n', i);
    end = end === -1 ? text.length : end + 1;
    const raw = text.slice(i, end);
    const line = raw.endsWith('\n') ? raw.slice(0, -1) : raw;
    i = end;

    if (fence) {
      const peeled = peelBlockquotes(line, fence.peelAllowed, fence.depth);
      const lead = /^[ \t]*/.exec(peeled.content)[0];
      const inContainer = peeled.depth >= fence.depth
        && (/^[ \t]*$/.test(peeled.content) || leadingColumnsFrom(lead, peeled.startColumn) >= fence.container);
      if (inContainer) {
        pushLiteral(raw);
        if (isFenceClosing(peeled.content, fence, peeled.startColumn)) fence = null;
        continue;
      }
      fence = null;
    }
    if (htmlBlock) {
      const peeled = peelBlockquotes(line, htmlBlock.peelAllowed, htmlBlock.depth);
      const lead = /^[ \t]*/.exec(peeled.content)[0];
      const inContainer = peeled.depth >= htmlBlock.depth
        && (/^[ \t]*$/.test(peeled.content) || leadingColumnsFrom(lead, peeled.startColumn) >= htmlBlock.container);
      if (inContainer) {
        if (htmlBlock.close === null) {
          if (/^[ \t]*$/.test(peeled.content)) {
            htmlBlock = null;
            pushProse();
            segments.push({ literal: false, text: raw });
            paragraphOpen = false;
            continue;
          }
          pushLiteral(raw);
          continue;
        }
        pushLiteral(raw);
        if (htmlBlock.close.test(peeled.content)) htmlBlock = null;
        continue;
      }
      htmlBlock = null;
    }
    // 純空白行不關閉清單；但沒有 blockquote 標記的空白行會結束 blockquote。
    if (/^[ \t]*$/.test(line)) {
      if (prevDepth !== 0) {
        listStacks.length = 1;
        prevDepth = 0;
      }
      pushProse();
      segments.push({ literal: false, text: raw });
      paragraphOpen = false;
      continue;
    }

    // 先依外層清單縮排算出 blockquote 標記可取用的縮排，再剝除 `>` 標記。
    const rawLead = /^[ \t]*/.exec(line)[0];
    const rawIndent = leadingColumns(rawLead);
    const outerStack = listStacks[0];
    while (outerStack.length > 0 && rawIndent < outerStack[outerStack.length - 1]) outerStack.pop();
    const outerContainer = outerStack.length > 0 ? outerStack[outerStack.length - 1] : 0;
    const outerAllowed = outerContainer + 3;
    const peeled = peelBlockquotes(line, outerAllowed, Infinity);
    let depth = peeled.depth;
    let content = peeled.content;
    let startColumn = peeled.startColumn;

    // 惰性續行：blockquote 段落未結束時，沒有 `>` 的續行仍屬同一個 inline 段落。
    if (depth === 0 && prevDepth > 0 && paragraphOpen && line.trim() !== ''
      && !outerBlockStart(line, rawIndent, outerContainer)) {
      prose += raw;
      paragraphOpen = true;
      continue;
    }
    if (depth !== prevDepth) {
      while (listStacks.length <= depth) listStacks.push([]);
      if (listStacks.length > depth + 1) listStacks.length = depth + 1;
      pushProse();
      paragraphOpen = false;
      prevDepth = depth;
    }
    const stack = listStacks[depth];
    if (/^[ \t]*$/.test(content)) {
      pushProse();
      segments.push({ literal: false, text: raw });
      paragraphOpen = false;
      continue;
    }

    const contentLead = /^[ \t]*/.exec(content)[0];
    const indent = leadingColumnsFrom(contentLead, startColumn);
    while (stack.length > 0 && indent < stack[stack.length - 1]) stack.pop();
    const container = stack.length > 0 ? stack[stack.length - 1] : 0;
    const relative = indent - container;
    const inner = container > 0 ? stripContainerIndent(content, container, startColumn) : content;

    const opened = fenceOpening(content, container, startColumn);
    if (opened) {
      pushLiteral(raw);
      fence = { ...opened, depth, container, peelAllowed: outerAllowed, allowedIndent: container + 3 };
      paragraphOpen = false;
      prevDepth = depth;
      continue;
    }

    // HTML 字面區塊與註解（相對於目前容器縮排 0–3 欄）。
    if (relative >= 0 && relative <= 3) {
      const html = htmlBlockStart(content);
      if (html && (html.interrupts || !paragraphOpen)) {
        pushLiteral(raw);
        const closedSameLine = html.close !== null && html.close.test(content);
        if (!closedSameLine) htmlBlock = { close: html.close, depth, container, peelAllowed: outerAllowed };
        paragraphOpen = false;
        prevDepth = depth;
        continue;
      }
    }

    // indented code；段落中的縮排續行依 CommonMark 仍是段落（prose），不是 code。
    if (relative >= 4) {
      if (paragraphOpen) {
        prose += raw;
      } else {
        pushLiteral(raw);
      }
      prevDepth = depth;
      continue;
    }

    // Setext 標題底線（=== 或 ---）只在同一容器內的段落才成立；惰性續行（blockquote／清單）
    // 不是標題底線，否則會把跨行的 inline code span 切開。
    const lazySetext = paragraphOpen && depth === paragraphDepth && indent < paragraphContainer;
    if (paragraphOpen && !lazySetext && SETEXT_HEADING_RE.test(inner)) {
      prose += raw;
      pushProse();
      paragraphOpen = false;
      prevDepth = depth;
      continue;
    }
    if (THEMATIC_BREAK_RE.test(inner)) {
      pushProse();
      segments.push({ literal: false, text: raw });
      paragraphOpen = false;
      prevDepth = depth;
      continue;
    }
    if (HEADING_RE.test(inner)) {
      pushProse();
      prose += raw;
      pushProse();
      paragraphOpen = false;
      prevDepth = depth;
      continue;
    }
    const marker = LIST_MARKER_RE.exec(content);
    if (marker) {
      const unordered = /^[-+*]$/.test(marker[2]);
      const ordered = /^\d+/.exec(marker[2]);
      const restNonEmpty = content.slice(marker[0].length).trim() !== '';
      // 依 CommonMark：清單可打斷段落，但空項目與不是從 1 開始的有序清單不行。
      const canStart = !paragraphOpen
        || (restNonEmpty && (unordered || Number(ordered[0]) === 1));
      if (!canStart) {
        prose += raw;
        prevDepth = depth;
        continue;
      }
      pushProse();
      const markerCols = leadingColumnsFrom(marker[1], startColumn);
      const afterMarker = startColumn + markerCols + marker[2].length;
      const spaces = advanceColumns(marker[3], afterMarker) - afterMarker;
      // CommonMark：只有空白內容的清單項目，padding 固定算 1 欄，後面的空白不算進內容縮排。
      const contentCol = markerCols + marker[2].length + (restNonEmpty && spaces >= 1 && spaces <= 4 ? spaces : 1);
      stack.push(contentCol);
      prose += raw;
      paragraphOpen = restNonEmpty;
      if (restNonEmpty) {
        paragraphContainer = contentCol;
        paragraphDepth = depth;
      }
      prevDepth = depth;
      continue;
    }

    // 一般散文
    if (!paragraphOpen) {
      paragraphContainer = container;
      paragraphDepth = depth;
    }
    prose += raw;
    paragraphOpen = true;
    prevDepth = depth;
  }
  pushProse();
  return segments;
}

// 只對 Markdown 散文中的連結做正規化；code 等字面上下文逐字保留。
function normalizeProseLinks(text) {
  return splitProse(text).map((seg) => (
    seg.literal
      ? seg.text
      : transformInlineLiteral(seg.text, (prose) => normalizeLinearIssueLinks(prose).replace(
        MD_LINK_URL_RE,
        (_, open, url, close) => `](${open}${decodeUrl(url)}${close})`,
      ))
  )).join('');
}

// 正規化 Plan 描述（E-397 第 18 點；E-522、E-567、E-568）：換行統一為 LF；圍欄外行首的已勾 checkbox
// 改回未勾；<issue> 連結標籤只保留 id 屬性；Markdown 散文中的 Linear issue 自動連結正規化成純文字
// E-<n>；Markdown 散文中的連結網址 percent-encoding 解回原字元；結尾恰好一個 LF。
// fenced code、indented code、inline code 與其他字面上下文只做換行正規化，其他 byte 原樣保留。
// Linear 用 patch 勾選步驟時會把連結裡的中文網址重新編碼，並把純文字 E-<n> 轉成 Linear issue 連結
// （E-522，2026-12-09；E-567，2026-12-14），所以這些寫法差異不算修改。
function normalizeDescription(text) {
  return normalizeProseLinks(legacyNormalizeDescription(text));
}

// E-522（2026-12-09）到 E-567 的正規化：解 Markdown 連結網址的 percent-encoding，但不認 Linear issue 自動連結。
// 只用來認上一版建立的舊憑證，新憑證不用。
function previousNormalizeDescription(text) {
  return legacyNormalizeDescription(text).replace(MD_LINK_URL_RE, (_, open, url, close) => `](${open}${decodeUrl(url)}${close})`);
}

// 2026-12-09 之前的正規化：不處理 Markdown 連結網址。只用來認舊憑證，新憑證不用。
function legacyNormalizeDescription(text) {
  let inFence = false;
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n').map((line) => {
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      return line;
    }
    return inFence ? line : line.replace(CHECKED_RE, '$1- [ ]');
  });
  return lines.join('\n').replace(ISSUE_TAG_RE, '<issue id="$1">').replace(/\n+$/, '') + '\n';
}

// 正規化後對 UTF-8 位元組算 SHA-256，回傳 `sha256:<hex>`。
function sha256(text) {
  return 'sha256:' + crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function hashDescription(text) {
  return sha256(normalizeDescription(text));
}

// 上一版（E-522）正規化的雜湊：verify 用它認 2026-12-09 之後、E-567 之前建立的憑證。
function previousHashDescription(text) {
  return sha256(previousNormalizeDescription(text));
}

// 舊正規化的雜湊：verify 用它認 2026-12-09 之前建立的憑證。
function legacyHashDescription(text) {
  return sha256(legacyNormalizeDescription(text));
}

// Linear 存檔時會把被改寫的清單裡散文中的純文字 E-<n> 轉成 issue 提及，Linear MCP 讀回
// `<issue id="…" label="E-<n>" href="…" />`（E-556、E-763，2026-12-25）。verify 對 prose-v2 憑證另外比對
// 「提及換回單號」後的雜湊（Eddie 2026-12-25 item 1272 選「兩件都改」）。只換屬性只有 id、label、href
// （各一次、雙引號）、單號（label 或內文）是 E-<n>、而且 href 必須有並指向同一張 elf-express 單的提及；
// code、HTML 字面區塊與註解不動。已知放寬：只換 id、label 與 href 不變時看不出來。
const MENTION_TICKET_RE = /^E-\d+$/;
const ISSUE_OPEN_TAG_RE = /^<issue((?:\s+[A-Za-z_:][A-Za-z0-9_.:-]*="[^"]*")*)\s*(\/?)>$/;
const TAG_ATTR_RE = /([A-Za-z_:][A-Za-z0-9_.:-]*)="([^"]*)"/g;
const MENTION_CLOSE_RE = /^(E-\d+)<\/issue\s*>/;

function parseIssueTag(tag) {
  const m = ISSUE_OPEN_TAG_RE.exec(tag);
  if (!m) return null;
  const attrs = {};
  for (const a of m[1].matchAll(TAG_ATTR_RE)) {
    if (!['id', 'label', 'href'].includes(a[1]) || Object.prototype.hasOwnProperty.call(attrs, a[1])) return null;
    attrs[a[1]] = a[2];
  }
  if (!attrs.id || attrs.href === undefined) return null;
  return { attrs, selfClosing: m[2] === '/' };
}

function mentionTicket(attrs, inner) {
  const ticket = attrs.label !== undefined ? attrs.label : inner;
  if (typeof ticket !== 'string' || !MENTION_TICKET_RE.test(ticket)) return null;
  if (inner !== undefined && attrs.label !== undefined && inner !== attrs.label) return null;
  return isLinearIssueUrl(attrs.href, ticket) ? ticket : null;
}

function issueMentionHook(text, start, tagEnd) {
  const parsed = parseIssueTag(text.slice(start, tagEnd));
  if (!parsed) return null;
  if (parsed.selfClosing) {
    const ticket = mentionTicket(parsed.attrs, undefined);
    return ticket ? { out: ticket, end: tagEnd } : null;
  }
  const close = MENTION_CLOSE_RE.exec(text.slice(tagEnd));
  if (!close) return null;
  const ticket = mentionTicket(parsed.attrs, close[1]);
  return ticket ? { out: ticket, end: tagEnd + close[0].length } : null;
}

// 只把 Markdown 散文中符合條件的 issue 提及換回 E-<n>，其他位元組不動；沒有可換的提及時回傳換行正規化後的原文。
function replaceIssueMentions(text) {
  return splitProse(String(text).replace(/\r\n?/g, '\n')).map((seg) => (
    seg.literal ? seg.text : transformInlineLiteral(seg.text, (prose) => prose, issueMentionHook)
  )).join('');
}

// 「提及換回單號」後再照 prose-v2 算的雜湊；verify 只在 v2 雜湊不符時用它比對 prose-v2 憑證。
function mentionHashDescription(text) {
  return hashDescription(replaceIssueMentions(text));
}

// 把一則留言統一成 Linear 形狀 { id, body, createdAt, author: { id } }：
// 有 Linear 欄位就用 Linear 欄位，否則取 Multica CLI 的 content／created_at／author_id；不是物件回 null。
function normalizeComment(c) {
  if (!c || typeof c !== 'object') return null;
  const body = typeof c.body === 'string' ? c.body : c.content;
  const createdAt = c.createdAt !== undefined ? c.createdAt : c.created_at;
  const authorId = c.author && typeof c.author === 'object' && c.author.id !== undefined ? c.author.id : c.author_id;
  return { id: c.id, body, createdAt, author: { id: authorId } };
}

// 依 createdAt 的實際時間由舊到新（同時間保留原順序）找出目前有效的核准留言；修改與撤回不限作者，核准只認 APPROVER_IDS 內的作者。
function findApproval(comments) {
  const sorted = (Array.isArray(comments) ? comments : [])
    .map(normalizeComment)
    .filter((c) => c && typeof c.body === 'string')
    .map((c, i) => ({ c, i, t: Date.parse(c.createdAt) }))
    .sort((x, y) => x.t - y.t || x.i - y.i)
    .map((x) => x.c);
  let required = 1;
  let current = null;
  let lastBlock = '';
  for (const c of sorted) {
    const body = c.body.replace(/^\s+/, '');
    const modified = MODIFIED_RE.exec(body);
    if (modified) {
      required = Math.max(required, Number(modified[1]));
      current = null;
      lastBlock = `計畫已修改 v${modified[1]} 之後沒有對應版號的核准留言`;
      continue;
    }
    if (REVOKED_RE.test(body)) {
      current = null;
      lastBlock = '最後一則核准之後有「核准撤回」';
      continue;
    }
    const approved = APPROVED_RE.exec(body);
    if (approved && APPROVER_IDS.includes(c.author.id)) {
      const version = approved[1] ? Number(approved[1]) : 1;
      if (version < required) continue;
      current = { ok: true, comment: c, auditor: approved[3].trim(), approvedAt: approved[2], version };
      continue;
    }
    if (!HUMAN_APPROVER_IDS.includes(c.author.id)) continue;
    if (DECISION_APPROVED_RE.test(body)) {
      current = { ok: true, comment: c, auditor: 'Eddie', approvedAt: taipeiDate(c.createdAt), version: required };
      continue;
    }
    const bare = BARE_APPROVED_RE.exec(body);
    if (!bare) continue;
    // 沒寫版號的簡寫核准的是留言當下的最新版。
    const version = bare[1] ? Number(bare[1]) : required;
    if (version < required) continue;
    current = { ok: true, comment: c, auditor: 'Eddie', approvedAt: taipeiDate(c.createdAt), version };
  }
  if (current) return current;
  return { ok: false, reason: lastBlock ? `找不到有效的核准留言：${lastBlock}` : '找不到有效的核准留言' };
}

function defaultApprovalsDir() {
  return path.join(os.homedir(), '.claude', 'superpowers', 'approvals');
}

// 輸入的 spec：沒有這個鍵就是沒有 Spec 的 Plan，憑證寫 none；有這個鍵就必須是 E-<數字>（checkInput 已擋其他值）。
function specOf(input) {
  return Object.hasOwn(input, 'spec') ? input.spec : NO_SPEC;
}

// 檢查 --plan 與輸入 JSON；不通過回 reason 字串，通過回 null。
function checkInput(input, plan) {
  if (typeof plan !== 'string' || !TICKET_RE.test(plan)) return `Plan 編號格式不符：${plan}`;
  if (!input || typeof input !== 'object') return '輸入不是 JSON 物件';
  if (input.plan !== plan) return `輸入的 plan（${input.plan}）與 --plan（${plan}）不同`;
  if (Object.hasOwn(input, 'spec') && (typeof input.spec !== 'string' || !TICKET_RE.test(input.spec))) {
    return `輸入的 spec 格式不符：${input.spec}（沒有 Spec 的 Plan 不要放 spec 這個鍵）`;
  }
  if (typeof input.description !== 'string' || input.description === '') return '輸入缺少 Plan 描述';
  if (!Array.isArray(input.comments)) return '輸入缺少留言陣列';
  for (const raw of input.comments) {
    const c = normalizeComment(raw);
    const ok = c && typeof c.id === 'string' && c.id !== '' && typeof c.body === 'string' && typeof c.author.id === 'string'
      && Number.isFinite(Date.parse(c.createdAt));
    if (!ok) return `留言欄位不完整（需要 id、body|content、createdAt|created_at、author.id|author_id）：${JSON.stringify(raw && raw.id)}`;
  }
  return null;
}

// 原子寫入：同目錄暫存檔（檔名不符合 E-<數字>.yaml）寫完再 rename。
function writeAtomic(file, text) {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.tmp`);
  try {
    fs.writeFileSync(tmp, text, { encoding: 'utf8' });
    fs.renameSync(tmp, file);
  } catch (err) {
    fs.rmSync(tmp, { force: true });
    throw err;
  }
}

// 依有效核准留言建立單一 Plan 的核准憑證。
function createCredential(input, { plan, approvalsDir = defaultApprovalsDir() } = {}) {
  const bad = checkInput(input, plan);
  if (bad) return { ok: false, reason: bad };
  const found = findApproval(input.comments);
  if (!found.ok) return { ok: false, reason: found.reason };
  const credential = {
    ticket: plan,
    plan,
    spec: specOf(input),
    approver_id: found.comment.author.id,
    linear_comment_id: String(found.comment.id),
    comment_created_at: String(found.comment.createdAt),
    approved_at: found.approvedAt,
    auditor: found.auditor,
    plan_hash: hashDescription(input.description),
    plan_hash_version: PLAN_HASH_VERSION,
  };
  const allFields = [...CREDENTIAL_FIELDS, ...CREDENTIAL_OPTIONAL_FIELDS];
  for (const key of allFields) {
    if (!SAFE_VALUE_RE.test(credential[key])) return { ok: false, reason: `欄位 ${key} 的值不能寫入憑證：${credential[key]}` };
  }
  const file = path.join(approvalsDir, plan + '.yaml');
  try {
    fs.mkdirSync(approvalsDir, { recursive: true });
    writeAtomic(file, allFields.map((key) => `${key}: ${credential[key]}\n`).join(''));
  } catch (err) {
    return { ok: false, reason: `寫入核准憑證失敗：${err.message}` };
  }
  return { ok: true, credential, file };
}

// 驗證本機憑證仍對應目前有效的核准留言與 Plan 描述；只讀不刪。
function verifyCredential(input, { plan, approvalsDir = defaultApprovalsDir() } = {}) {
  const bad = checkInput(input, plan);
  if (bad) return { ok: false, reason: bad, action: 'stop' };
  const credential = readCredential(approvalsDir, plan);
  if (!credential) return { ok: false, reason: '沒有有效的核准憑證（不存在、損壞或欄位不符）', action: 'stop' };
  if (credential.spec !== specOf(input)) return { ok: false, reason: `憑證的 spec（${credential.spec}）與輸入（${specOf(input)}）不同`, action: 'stop' };
  const found = findApproval(input.comments);
  if (!found.ok) return { ok: false, reason: found.reason, action: 'revoke' };
  if (!input.comments.some((c) => c && String(c.id) === credential.linear_comment_id)) {
    return { ok: false, reason: `憑證引用的核准留言 ${credential.linear_comment_id} 已不在 Plan 上`, action: 'revoke' };
  }
  if (String(found.comment.id) !== credential.linear_comment_id) {
    return { ok: false, reason: `目前有效的核准留言是 ${found.comment.id}，不是憑證引用的那則`, action: 'recreate' };
  }
  const hash = hashDescription(input.description);
  // 有 plan_hash_version 的新憑證只認散文正規化的新雜湊；沒有版本欄位的舊憑證才相容 2026-12-09 前
  // legacy 與上一版（解網址編碼、不認 Linear issue 自動連結）的舊雜湊。這樣舊憑證不會立即失效，
  // 新憑證也不會被舊演算法的 code 內網址編碼差異吸收。create 一律寫新雜湊與新版本。
  const legacyHashes = credential.plan_hash_version === PLAN_HASH_VERSION
    ? []
    : [previousHashDescription(input.description), legacyHashDescription(input.description)];
  if (hash === credential.plan_hash || legacyHashes.includes(credential.plan_hash)) return { ok: true, credential };
  // prose-v2 憑證：v2 雜湊不符時，再比對「提及換回單號」後的雜湊（只有這種憑證，沒有版本欄的舊憑證不用）。
  if (credential.plan_hash_version === PLAN_HASH_VERSION && mentionHashDescription(input.description) === credential.plan_hash) {
    return { ok: true, credential, via: 'mention' };
  }
  return { ok: false, reason: `Plan 描述雜湊不符（憑證 ${credential.plan_hash}，目前 ${hash}）`, action: 'stop' };
}

// 刪除單一 Plan 的核准憑證；檔案本來就不存在時 removed 為 false。
function revokeCredential({ plan, approvalsDir = defaultApprovalsDir() } = {}) {
  if (typeof plan !== 'string' || !TICKET_RE.test(plan)) return { removed: false };
  const file = path.join(approvalsDir, plan + '.yaml');
  if (!fs.existsSync(file)) return { removed: false };
  fs.rmSync(file);
  return { removed: true };
}

const NEXT_STEP = {
  revoke: '執行 revoke 刪除憑證、停止實作，並在 Plan 留言',
  recreate: '依目前有效的核准留言重新執行 create',
  stop: '停下回報 Eddie，不開工、不自行重建憑證',
};

function parseArgs(argv) {
  const args = { mode: argv[0] };
  for (let i = 1; i < argv.length; i += 2) {
    const key = argv[i];
    if (!/^--(plan|input|approvals-dir|reason)$/.test(key) || i + 1 >= argv.length) return null;
    args[key.slice(2)] = argv[i + 1];
  }
  return args;
}

function printSummary(mode, plan, spec, credential, result) {
  const lines = [`[elf-approval] ${mode} ${plan}${spec ? `（Spec ${spec}）` : ''}：${result}`];
  if (credential) {
    lines.push(`  linear_comment_id: ${credential.linear_comment_id}`);
    lines.push(`  核准者: ${credential.approver_id}`);
    lines.push(`  留言時間: ${credential.comment_created_at}`);
    lines.push(`  審計員: ${credential.auditor}（${credential.approved_at}）`);
    lines.push(`  plan_hash: ${credential.plan_hash}`);
    lines.push(`  檔案: ${plan}.yaml`);
  }
  process.stdout.write(lines.join('\n') + '\n');
}

function main(argv) {
  const args = parseArgs(argv);
  if (!args || !['create', 'verify', 'revoke'].includes(args.mode) || !args.plan || (args.mode !== 'revoke' && !args.input)) {
    process.stderr.write('用法：node elf-approval.cjs create|verify --plan E-<N> --input <json>\n      node elf-approval.cjs revoke --plan E-<N> [--reason <文字>]\n');
    return 2;
  }
  const opts = { plan: args.plan, approvalsDir: args['approvals-dir'] || defaultApprovalsDir() };
  if (args.mode === 'revoke') {
    if (!TICKET_RE.test(args.plan)) {
      process.stderr.write(`Plan 編號格式不符：${args.plan}\n`);
      return 2;
    }
    const { removed } = revokeCredential(opts);
    printSummary('revoke', args.plan, '', null, removed ? '已刪除核准憑證' : '沒有核准憑證可刪');
    if (args.reason) process.stdout.write(`  原因: ${args.reason}\n`);
    return 0;
  }
  let input;
  try {
    input = JSON.parse(fs.readFileSync(args.input, 'utf8').replace(/^﻿/, ''));
  } catch (err) {
    printSummary(args.mode, args.plan, '', null, '失敗');
    process.stdout.write(`  原因: 讀不到輸入 JSON（${err.message}）\n  建議動作: ${NEXT_STEP.stop}\n`);
    return 1;
  }
  const result = args.mode === 'create' ? createCredential(input, opts) : verifyCredential(input, opts);
  if (result.ok) {
    printSummary(args.mode, args.plan, input.spec, result.credential, args.mode === 'create' ? '已建立核准憑證' : (result.via === 'mention' ? '驗證通過（提及換回單號後相符）' : '驗證通過'));
    return 0;
  }
  printSummary(args.mode, args.plan, input && input.spec, null, '失敗');
  process.stdout.write(`  原因: ${result.reason}\n  建議動作: ${NEXT_STEP[result.action || 'stop']}\n`);
  return 1;
}

module.exports = {
  normalizeDescription,
  hashDescription,
  previousHashDescription,
  legacyHashDescription,
  mentionHashDescription,
  normalizeComment,
  findApproval,
  createCredential,
  verifyCredential,
  revokeCredential,
};

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}
