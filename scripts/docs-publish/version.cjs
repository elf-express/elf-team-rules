'use strict';

const VERSION = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?$/;

function matchVersion(tag) {
  return typeof tag === 'string' ? VERSION.exec(tag) : null;
}

function parseVersion(tag) {
  const parts = matchVersion(tag);
  if (!parts) return null;
  const [, major, minor, patch, suffix] = parts;
  return {
    tag, major: Number(major), minor: Number(minor), patch: Number(patch),
    prerelease: suffix ? suffix.split('.') : [],
  };
}

function isPrerelease(tag) {
  return Boolean(matchVersion(tag)?.[4]);
}

function compareIdentifier(a, b) {
  if (a === b) return 0;
  const numericA = /^\d+$/.test(a);
  const numericB = /^\d+$/.test(b);
  if (numericA !== numericB) return numericA ? -1 : 1;
  if (numericA) {
    a = BigInt(a);
    b = BigInt(b);
    if (a === b) return 0;
  }
  return a < b ? -1 : 1;
}

function compareVersions(a, b) {
  // Compare the original digits even when parseVersion's number fields would round.
  const left = matchVersion(a);
  const right = matchVersion(b);
  if (!left || !right) throw new TypeError('版號格式錯誤');
  for (let i = 1; i <= 3; i++) {
    const order = compareIdentifier(left[i], right[i]);
    if (order) return order;
  }
  if (left[4] === right[4]) return 0;
  if (!left[4]) return 1;
  if (!right[4]) return -1;
  const x = left[4].split('.');
  const y = right[4].split('.');
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const order = compareIdentifier(x[i], y[i]);
    if (order) return order;
  }
  return Math.sign(x.length - y.length);
}

function validateInputs({ project, docsDir, name }) {
  const errors = [];
  if (typeof project !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(project)) {
    errors.push('project 只允許小寫英數字，以單一連字號分隔');
  }
  if (typeof docsDir !== 'string' || !/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(docsDir)
    || docsDir.split('/').some(part => part === '.' || part === '..')) {
    errors.push('docs-dir 必須是相對路徑，不能含 . 或 .. 路徑段');
  }
  if (typeof name !== 'string' || !name.trim() || /[\r\n\u2028\u2029]/.test(name) || [...name].length > 100) {
    errors.push('name 須為 1 至 100 字的單行名稱');
  }
  return errors;
}

module.exports = { parseVersion, compareVersions, isPrerelease, validateInputs };
