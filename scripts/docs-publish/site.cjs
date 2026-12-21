'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parseVersion, compareVersions, isPrerelease } = require('./version.cjs');

function updateVersions(current, tag) {
  if (!parseVersion(tag)) throw new TypeError('版號格式錯誤');
  let latest = current?.latest ?? null;
  if (!isPrerelease(tag) && (latest === null || compareVersions(tag, latest) > 0)) {
    latest = tag;
  }
  const tags = new Set(current?.versions.map(item => item.version));
  tags.add(tag);
  const versions = [...tags].sort((a, b) => compareVersions(b, a))
    .map(version => ({ version, prerelease: isPrerelease(version) }));
  return { latest, versions };
}

function renderLatestRedirect(latest) {
  if (!parseVersion(latest)) throw new TypeError('版號格式錯誤');
  const url = '../' + latest + '/';
  return `<!doctype html>
<html lang="zh-Hant">
<head><meta charset="utf-8"><title>最新版文件</title>
<meta http-equiv="refresh" content="0; url=${url}"></head>
<body><a href="${url}">${latest}</a></body>
</html>
`;
}

class PublishError extends Error {}

function findProject(current, id) {
  return current?.projects.find(project => project.id === id);
}

function putProject(current, entry) {
  const projects = (current?.projects ?? []).filter(project => project.id !== entry.id);
  projects.push(entry);
  projects.sort((a, b) => a.id === b.id ? 0 : a.id < b.id ? -1 : 1);
  return { projects };
}

function checkOwner(current, { id, repositoryId, directoryExists }) {
  const entry = findProject(current, id);
  if (!entry && !directoryExists) return true;
  if (!entry || !Object.hasOwn(entry, 'repositoryId')) {
    throw new PublishError(`專案代號 ${id} 已有內容但沒有登記所屬 repo，請管理員以 claim-project 補登`);
  }
  if (entry.repositoryId !== repositoryId) {
    throw new PublishError(`專案代號 ${id} 已由其他 repo 使用，請換一個代號或請管理員移除舊專案`);
  }
  return false;
}

function reserveProject(current, { id, name, repositoryId }) {
  return putProject(current, { id, name, repositoryId, latest: null, newest: null, prerelease: true });
}

function updateProjects(current, { id, name, versions, repositoryId }) {
  const { latest } = versions;
  return putProject(current, {
    id, name, repositoryId, latest, newest: versions.versions[0].version, prerelease: latest === null,
  });
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, char => entities[char]);
}

function renderIndex({ projects }) {
  const rows = projects.filter(project => project.newest !== null).map(({ id, name, latest, newest }) => {
    const url = `/${escapeHtml(id)}/${escapeHtml(latest ?? newest)}/`;
    const label = latest === null ? '（預發布）' : '';
    return `<li><a href="${url}">${escapeHtml(name)}</a>${label}</li>`;
  });
  return `<!doctype html>
<html lang="zh-Hant">
<head><meta charset="utf-8"><title>專案文件</title></head>
<body><h1>專案文件</h1><ul>
${rows.join('\n')}
</ul></body>
</html>
`;
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

function writeFileAtomic(file, content) {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.tmp`);
  const fd = fs.openSync(tmp, 'wx');
  try {
    try {
      fs.writeFileSync(fd, content);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmp, file);
  } catch (error) {
    fs.rmSync(tmp, { force: true });
    throw error;
  }
}

module.exports = {
  PublishError, findProject, putProject, checkOwner, reserveProject,
  updateVersions, renderLatestRedirect, updateProjects, renderIndex, readJson, writeFileAtomic,
};
