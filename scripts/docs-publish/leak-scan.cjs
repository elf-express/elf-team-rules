'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DOMAIN = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;

function parseDomainList(raw = '') {
  const items = raw.toLowerCase().split(/[,\s]+/).map(item => item.replace(/^\.+/, ''))
    .filter(Boolean);
  if (items.some(item => !DOMAIN.test(item))) {
    throw new Error('DOCS_INTERNAL_DOMAINS 格式不合法');
  }
  return [...new Set(items)];
}

function parseAllowlist(text) {
  return new Set(text.split(/\r?\n/).map(item => item.trim().toLowerCase())
    .filter(item => item && !item.startsWith('#')));
}

function isPrivate(match) {
  const [a, b, c, d] = match.slice(1).map(Number);
  if (Math.max(a, b, c, d) > 255) return false;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

// Hosts contain only letters, digits, dots and hyphens. Only dots can delimit
// a domain inside a host. Search literally so configured dots never act as wildcards.
function containsDomain(host, domain) {
  if (!domain) return false;
  let index = host.indexOf(domain);
  while (index !== -1) {
    const end = index + domain.length;
    if ((index === 0 || host[index - 1] === '.') && (end === host.length || host[end] === '.')) {
      return true;
    }
    index = host.indexOf(domain, index + 1);
  }
  return false;
}

function scanText(text, { domains, allow }) {
  const findings = [];
  const address = /(?<![0-9A-Za-z.])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?![0-9A-Za-z]|\.[0-9])/g;
  const lines = text.split(/\r\n?|\n/);
  for (const [index, line] of lines.entries()) {
    for (const match of line.matchAll(address)) {
      if (isPrivate(match) && !allow.has(match[0])) {
        findings.push({ line: index + 1, kind: 'private-ip' });
      }
    }
    for (const [value] of line.matchAll(/[A-Za-z0-9.-]+/g)) {
      const host = value.toLowerCase();
      if (!allow.has(host) && domains.some(domain => containsDomain(host, domain))) {
        findings.push({ line: index + 1, kind: 'internal-domain' });
      }
    }
  }
  return findings;
}

// File names are untrusted too. Do not rely on token boundaries or allowlist
// exemptions when deciding what may be printed in an Actions log.
function reportPath(file, domains) {
  const lower = file.toLowerCase();
  if (/[\x00-\x1f\x7f-\x9f\u2028\u2029]|::|##\[/u.test(file) ||
      domains.some(domain => lower.includes(domain))) return '[redacted]';
  for (const match of file.matchAll(/(?=(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}))/g)) {
    if (isPrivate(match)) return '[redacted]';
  }
  return file;
}

function scanTree(root, opts, { exclude = [], source = true } = {}) {
  const findings = [];
  const skipped = new Set(exclude);
  const unsupported = '文件目錄含不支援的檔案類型或符號連結';
  if (!fs.lstatSync(root).isDirectory()) throw new Error(unsupported);
  const { O_RDONLY, O_NOFOLLOW, O_NONBLOCK } = fs.constants;
  function readRegularFile(full) {
    const fd = fs.openSync(full, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    try {
      if (!fs.fstatSync(fd).isFile()) throw new Error(unsupported);
      return fs.readFileSync(fd);
    } finally {
      fs.closeSync(fd);
    }
  }
  function visit(relative) {
    for (const entry of fs.readdirSync(path.join(root, relative), { withFileTypes: true })) {
      const name = entry.name;
      const child = path.join(relative, name);
      if (skipped.has(child)) continue;
      if (entry.isDirectory()) {
        if (source && (name === 'node_modules' ||
            (name === 'cache' && path.basename(relative) === '.vitepress'))) continue;
        visit(child);
        continue;
      }
      if (!entry.isFile()) throw new Error(unsupported);
      const data = readRegularFile(path.join(root, child));
      if (data.includes(0)) continue;
      const file = reportPath(child, opts.domains);
      for (const hit of scanText(data.toString('utf8'), opts)) findings.push({ file, ...hit });
    }
  }
  visit('');
  return findings;
}

function formatFindings(findings) {
  return findings.map(({ file, line, kind }) =>
    `${file}:${line} ${kind === 'private-ip' ? '私有 IP' : '內部網域'}`).join('\n');
}

module.exports = { parseDomainList, parseAllowlist, scanText, scanTree, formatFindings };
