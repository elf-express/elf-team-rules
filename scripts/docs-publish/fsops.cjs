'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { validateInputs } = require('./version.cjs');
const { PublishError, findProject, putProject, reserveProject, updateProjects,
  readJson, renderIndex, writeFileAtomic } = require('./site.cjs');

function isDirectory(dir) {
  const info = fs.lstatSync(dir, { throwIfNoEntry: false });
  if (!info) return false;
  if (!info.isDirectory()) throw new Error('路徑必須是實體目錄');
  return true;
}

function requireDirectory(dir) {
  if (!isDirectory(dir)) throw new Error('目錄不存在');
}

function assertSeparate(a, b) {
  if (a === b || a.startsWith(b + path.sep) || b.startsWith(a + path.sep)) {
    throw new Error('暫存、正式與回收目錄不能重疊');
  }
}

function replaceVersionDir(staging, target, trashDir) {
  // 以實際父目錄比對，避免不同路徑指向同一個待刪目錄。
  [staging, target, trashDir] = [staging, target, trashDir].map(dir => {
    const absolute = path.resolve(dir);
    if (absolute === path.dirname(absolute)) throw new Error('不能替換檔案系統根目錄');
    return path.join(fs.realpathSync(path.dirname(absolute)), path.basename(absolute));
  });
  assertSeparate(staging, target);
  assertSeparate(staging, trashDir);
  assertSeparate(target, trashDir);

  requireDirectory(staging);
  const replacing = isDirectory(target);
  if (!isDirectory(trashDir)) fs.mkdirSync(trashDir);
  const backup = path.join(trashDir, path.basename(target));
  // If a previous swap stopped after the first rename, the backup is the
  // only remaining copy. Keep it for rollback until staging is in place.
  const interrupted = isDirectory(backup);
  if (replacing && interrupted) fs.rmSync(backup, { recursive: true });
  if (replacing) fs.renameSync(target, backup);
  try {
    fs.renameSync(staging, target);
  } catch (error) {
    if (replacing || interrupted) fs.renameSync(backup, target);
    throw error;
  }
  if (replacing || interrupted) fs.rmSync(backup, { recursive: true });
}

function projectState(root, id) {
  const errors = validateInputs({ project: id, name: 'docs', docsDir: 'docs' });
  if (errors.length) throw new TypeError(errors[0]);
  root = path.resolve(root);
  requireDirectory(root);
  const projectDir = path.join(root, id);
  const exists = isDirectory(projectDir);
  const file = path.join(root, 'projects.json');
  const info = fs.lstatSync(file, { throwIfNoEntry: false });
  if (info && !info.isFile()) throw new Error('projects.json 必須是一般檔案');
  const current = readJson(file, { projects: [] });
  return { root, projectDir, exists, file, current };
}

function claimProject(root, id, repositoryId) {
  const { projectDir, exists, file, current } = projectState(root, id);
  const entry = findProject(current, id);
  let next;
  if (entry) {
    if (Object.hasOwn(entry, 'repositoryId')) {
      throw new PublishError(`專案代號 ${id} 已登記所屬 repo，不可覆寫`);
    }
    next = putProject(current, { ...entry, repositoryId });
  } else {
    if (!exists) throw new PublishError(`找不到專案代號 ${id}`);
    const versionFile = path.join(projectDir, 'versions.json');
    const stat = fs.lstatSync(versionFile, { throwIfNoEntry: false });
    if (stat && !stat.isFile()) throw new Error('versions.json 必須是一般檔案');
    const project = { id, name: id, repositoryId };
    next = stat ? updateProjects(current, { ...project, versions: readJson(versionFile, null) })
      : reserveProject(current, project);
  }
  writeFileAtomic(file, JSON.stringify(next, null, 2) + '\n');
}

function removeProject(root, id) {
  const { projectDir, exists, file, current } = projectState(root, id);
  const next = { projects: current.projects.filter(project => project.id !== id) };
  const index = renderIndex(next);
  if (exists) fs.rmSync(projectDir, { recursive: true });
  writeFileAtomic(file, JSON.stringify(next, null, 2) + '\n');
  writeFileAtomic(path.join(root, 'index.html'), index);
}

module.exports = { replaceVersionDir, removeProject, claimProject };
