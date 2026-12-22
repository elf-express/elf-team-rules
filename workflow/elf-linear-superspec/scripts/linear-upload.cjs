#!/usr/bin/env node
'use strict';
// 把錄影與截圖上傳成 Linear 工作單的附件，並可留一則嵌入這些檔案的留言。
// 給 Orca 機器人用：`orca linear` 只能貼網址、不能上傳檔案，機器人也拿不到 Linear MCP 的上傳工具，
// 這支只要 node 與一個 Linear API key，任何模型的機器人都能跑（Eddie 2026-12-20）。
//
// 用法：
//   node linear-upload.cjs E-123 <檔案>... [--comment <開頭字>] [--body-file <markdown 檔>]
//     每個檔案：Linear fileUpload 取上傳位置 → HTTP PUT → attachmentCreate 掛到單上。
//     有 --comment 時再留一則留言：第一行是開頭字（例如「畫面實測」「試車報告」），
//     接著 --body-file 的內容，最後嵌入全部檔案（圖片內嵌，其他給連結）。
//     最後印一行 JSON：單號、每個檔案的附件、留言的連結。別人要看時給留言連結：
//     檔案網址要登入 Linear 才看得到，工具回傳的簽章網址幾分鐘就失效。
//   node linear-upload.cjs --set-key     存 Linear API key（從鍵盤輸入，不顯示；也接受管線輸入）
//   node linear-upload.cjs --clear-key   刪掉存的 key
//   node linear-upload.cjs --check       用存的 key 問 Linear 這是誰，確認 key 可用
//
// key 依序取自環境變數 LINEAR_API_KEY、檔案 ~/.config/elf-linear/api-key（權限 600）。
// 結束碼：0 成功；1 失敗（訊息在 stderr）；2 用法錯誤。
//
// 檔案內容僅送往固定 Linear API 授權的 HTTPS 位置，兩種請求都禁止重新導向。
// 上傳時把使用者指定的檔案送到 Linear 給的上傳網址；把 key 檔裡的 key 放進 Linear API 的 Authorization。
// key 不改成只讀環境變數：Orca 啟動機器人時不一定帶到使用者 shell 設的變數，機器人會拿不到 key
// （2026-12-20 決定照現狀，Eddie 交由 AI 判斷）。檔案只在開頭讀一次（readRegularFile），避免先查再讀的競爭。

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const API_URL = 'https://api.linear.app/graphql';
const KEY_FILE = path.resolve(
  process.env.ELF_LINEAR_KEY_FILE || path.join(os.homedir(), '.config', 'elf-linear', 'api-key')
);

const TYPES = {
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.json': 'application/json',
  '.log': 'text/plain'
};

function contentType(file) {
  return TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

// 存檔與送出前使用相同檢查，錯誤訊息不得帶出金鑰內容。
function normalizeKey(value) {
  const key = value.trim();
  if (/[^\x20-\x7e]/.test(key)) throw new Error('Linear API key 格式錯誤');
  return key;
}

function readKey() {
  if (process.env.LINEAR_API_KEY) return normalizeKey(process.env.LINEAR_API_KEY);
  try {
    return normalizeKey(readRegularFile(KEY_FILE, true).toString('utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    return '';
  }
}

async function gql(key, query, variables) {
  const res = await fetch(API_URL, {
    method: 'POST', redirect: 'error',
    headers: { 'Content-Type': 'application/json', Authorization: key },
    body: JSON.stringify({ query, variables })
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(`Linear 回應不是 JSON（HTTP ${res.status}）：${text.slice(0, 200)}`);
  }
  if (body.errors && body.errors.length) {
    throw new Error(`Linear 回錯誤：${body.errors.map((e) => e.message).join('；')}`);
  }
  if (!res.ok) throw new Error(`Linear 回 HTTP ${res.status}`);
  return body.data;
}

async function findIssue(key, identifier) {
  const data = await gql(key, 'query($id: String!) { issue(id: $id) { id identifier url } }', { id: identifier });
  if (!data || !data.issue) throw new Error(`找不到工作單 ${identifier}`);
  return data.issue;
}

// 開檔一次，用同一個 fd 判斷是不是一般檔案並讀出內容：先 stat 路徑再讀路徑，中間檔案可能被換掉。
function readRegularFile(file, credential = false) {
  const { O_RDONLY, O_NOFOLLOW, O_NONBLOCK } = fs.constants;
  let fd;
  try {
    fd = fs.openSync(file, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
  } catch (err) {
    if (err.code === 'ELOOP') throw new Error('不接受符號連結');
    throw err;
  }
  try {
    // 開檔後才比對路徑，沒有 O_NOFOLLOW 的平台也要拒絕符號連結。後續只讀同一個 fd。
    const stat = fs.fstatSync(fd, { bigint: true });
    const entry = fs.lstatSync(file, { bigint: true });
    if (entry.isSymbolicLink()) throw new Error('不接受符號連結');
    if (entry.dev !== stat.dev || entry.ino !== stat.ino) throw new Error('開啟後檔案已變更');
    if (credential && process.platform !== 'win32' && (stat.uid !== BigInt(process.getuid()) || (stat.mode & 0o077n))) {
      throw new Error('key 檔須由本人持有且只允許本人存取');
    }
    if (!credential) {
      const key = fs.statSync(KEY_FILE, { bigint: true, throwIfNoEntry: false });
      if (key && key.dev === stat.dev && key.ino === stat.ino) throw new Error('禁止上傳 key 檔');
    }
    if (!stat.isFile()) throw new Error(`${file} 不是檔案`);
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

async function uploadOne(key, issue, file, content) {
  const stat = { size: content.length };
  const name = path.basename(file);
  const type = contentType(file);
  const data = await gql(
    key,
    `mutation($contentType: String!, $filename: String!, $size: Int!) {
      fileUpload(contentType: $contentType, filename: $filename, size: $size) {
        success uploadFile { uploadUrl assetUrl headers { key value } }
      }
    }`,
    { contentType: type, filename: name, size: stat.size }
  );
  const up = data && data.fileUpload && data.fileUpload.uploadFile;
  if (!data.fileUpload.success || !up) throw new Error(`${name}：Linear 沒有給上傳位置`);
  const target = new URL(up.uploadUrl);
  if (target.protocol !== 'https:' || target.username || target.password || target.port || target.hash) {
    throw new Error('不接受此上傳位置');
  }
  const headers = new Headers({ 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000' });
  for (const h of up.headers || []) {
    if (/^(authorization|proxy-authorization|cookie|host)$/i.test(h.key)) throw new Error('不接受此上傳標頭');
    headers.set(h.key, h.value);
  }
  const put = await fetch(target, { method: 'PUT', redirect: 'error', headers, body: content });
  if (!put.ok) throw new Error(`${name}：上傳失敗，HTTP ${put.status}`);
  const att = await gql(
    key,
    `mutation($input: AttachmentCreateInput!) {
      attachmentCreate(input: $input) { success attachment { id url title } }
    }`,
    { input: { issueId: issue.id, title: name, url: up.assetUrl } }
  );
  if (!att.attachmentCreate.success) throw new Error(`${name}：已上傳，但掛到 ${issue.identifier} 失敗`);
  return { file: name, contentType: type, size: stat.size, assetUrl: up.assetUrl, attachmentId: att.attachmentCreate.attachment.id };
}

function commentBody(heading, body, uploads) {
  const lines = [heading];
  if (body && body.trim()) lines.push('', body.trim());
  lines.push('');
  for (const u of uploads) {
    lines.push(u.contentType.startsWith('image/') ? `![${u.file}](${u.assetUrl})` : `[${u.file}](${u.assetUrl})`);
  }
  return lines.join('\n');
}

// 等同 data.toString('utf8').trim() === key，但只解碼固定大小的區塊。
// key 已去除首尾空白。只從第一個非空白字元開始比對，遇到不同內容就停止。
function isKeyCopy(data, key) {
  const decoder = new TextDecoder();
  const chunkSize = 64 * 1024;
  let matched = 0;
  for (let offset = 0; offset < data.length; offset += chunkSize) {
    const end = offset + chunkSize;
    const text = decoder.decode(data.subarray(offset, end), { stream: end < data.length });
    const chunk = matched === 0 ? text.trimStart() : text;
    const count = Math.min(chunk.length, key.length - matched);
    if (!key.startsWith(chunk.slice(0, count), matched)) return false;
    matched += count;
    if (chunk.slice(count).trim()) return false;
  }
  return matched === key.length;
}

async function upload(argv) {
  const files = [];
  let heading = '';
  let bodyFile = '';
  let identifier = '';
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--comment') heading = argv[++i] || '';
    else if (a === '--body-file') bodyFile = argv[++i] || '';
    else if (!identifier) identifier = a;
    else files.push(a);
  }
  if (!/^[A-Za-z]+-\d+$/.test(identifier) || files.length === 0) {
    console.error('用法：node linear-upload.cjs E-123 <檔案>... [--comment <開頭字>] [--body-file <markdown 檔>]');
    return 2;
  }
  if (argv.includes('--comment') && !heading.trim()) {
    console.error('--comment 要給開頭字，例如「畫面實測」');
    return 2;
  }
  let body = '';
  const contents = [];
  for (const f of files) {
    try {
      contents.push(readRegularFile(f));
    } catch (err) {
      console.error(err.code === 'ENOENT' ? `找不到檔案：${f}` : err.message);
      return 2;
    }
  }
  if (heading && bodyFile) body = readRegularFile(bodyFile).toString('utf8');
  const key = readKey();
  if (!key) {
    console.error(`沒有 Linear API key：先執行 node ${path.basename(__filename)} --set-key（存到 ${KEY_FILE}），或設定 LINEAR_API_KEY`);
    return 1;
  }
  if (heading.trim() === key || body.trim() === key || contents.some((data) => isKeyCopy(data, key))) {
    throw new Error('禁止上傳 key 內容');
  }
  const issue = await findIssue(key, identifier.toUpperCase());
  const uploads = [];
  for (let i = 0; i < files.length; i += 1) uploads.push(await uploadOne(key, issue, files[i], contents[i]));
  let comment = null;
  if (heading) {
    const data = await gql(
      key,
      `mutation($input: CommentCreateInput!) { commentCreate(input: $input) { success comment { id url } } }`,
      { input: { issueId: issue.id, body: commentBody(heading.trim(), body, uploads) } }
    );
    if (!data.commentCreate.success) throw new Error(`檔案都已掛上 ${issue.identifier}，但留言失敗`);
    comment = data.commentCreate.comment;
  }
  console.log(JSON.stringify({ issue: issue.identifier, issueUrl: issue.url, uploads, comment }));
  return 0;
}

function setKey() {
  const save = (value) => {
    const key = normalizeKey(value);
    if (!key) throw new Error('沒有輸入 key');
    fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true, mode: 0o700 });
    fs.writeFileSync(KEY_FILE, key + '\n', { mode: 0o600 });
    fs.chmodSync(KEY_FILE, 0o600);
    console.log(`\n已存到 ${KEY_FILE}（只有你的帳號讀得到）`);
  };
  if (!process.stdin.isTTY) {
    save(fs.readFileSync(0, 'utf8'));
    return Promise.resolve(0);
  }
  process.stdout.write('貼上 Linear API key 後按 Enter（輸入不會顯示）：');
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return new Promise((resolve) => {
    let buf = '';
    process.stdin.on('data', (chunk) => {
      for (const ch of chunk.toString('utf8')) {
        if (ch === '\r' || ch === '\n') {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          try {
            save(buf);
            resolve(0);
          } catch (err) {
            console.error(`\nERROR: ${err.message}`);
            resolve(1);
          }
          return;
        }
        if (ch === '\u0003') {
          process.stdin.setRawMode(false);
          process.exit(130);
        }
        if (ch === '\u007f') buf = buf.slice(0, -1);
        else buf += ch;
      }
    });
  });
}

async function check() {
  const key = readKey();
  if (!key) {
    console.error(`沒有 Linear API key：先執行 --set-key（存到 ${KEY_FILE}）`);
    return 1;
  }
  const data = await gql(key, 'query { viewer { name } }', {});
  console.log(`key 可用：${data.viewer.name}`);
  return 0;
}

async function main(argv) {
  const [first] = argv;
  if (first === '--set-key') return setKey();
  if (first === '--clear-key') {
    fs.rmSync(KEY_FILE, { force: true });
    console.log('已刪除 key');
    return 0;
  }
  if (first === '--check') return check();
  return upload(argv);
}

module.exports = { contentType, commentBody, main };

if (require.main === module) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (err) => {
      console.error(`linear-upload: ${err.message}`);
      process.exitCode = 1;
    }
  );
}
