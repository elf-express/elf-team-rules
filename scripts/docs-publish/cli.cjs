'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { parseVersion, validateInputs } = require('./version.cjs');
const {
  PublishError, checkOwner, reserveProject, updateVersions, renderLatestRedirect, updateProjects, renderIndex, readJson, writeFileAtomic,
} = require('./site.cjs');
const { parseDomainList, parseAllowlist, scanTree, formatFindings } = require('./leak-scan.cjs');
const { replaceVersionDir, removeProject, claimProject } = require('./fsops.cjs');

const { PagesError, requestPagesBuild } = require('./pages.cjs');

const commands = {
  'pages-build': ['repo', 'site-sha'],
  check: ['tag', 'project', 'docs-dir', 'name'],
  'leak-scan': ['src', 'dist', 'allowlist'],
  'publish-pages': ['site', 'dist', 'tag'],
  'publish-internal': ['root', 'project', 'name', 'staging', 'tag', 'repository-id'],
  'claim-project': ['root', 'project', 'repository-id'],
  'remove-project': ['root', 'project'],
};

function optionsFor(command, args) {
  if (!Object.hasOwn(commands, command)) return null;
  const keys = commands[command];
  const options = Object.fromEntries(keys.map(key => [key, { type: 'string', multiple: true }]));
  try {
    const { values } = parseArgs({ args, options });
    if (keys.some(key => values[key]?.length !== 1)) return null;
    return Object.fromEntries(keys.map(key => [key, values[key][0]]));
  } catch {
    return null;
  }
}

function requireValid(ok) {
  if (!ok) throw new Error('輸入或文件目錄不合法');
}

// Reject symlink ancestors as well as the final component, including dangling links.
function checkedPath(value, { optional = false, file = false } = {}) {
  requireValid(value);
  const absolute = path.resolve(value);
  let current = path.parse(absolute).root;
  requireValid(absolute !== current);
  for (const segment of path.relative(current, absolute).split(path.sep)) {
    current = path.join(current, segment);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!stat && optional) break;
    requireValid(file && current === absolute ? stat?.isFile() : stat?.isDirectory());
  }
  return absolute;
}

function inside(parent, child) {
  const relative = path.relative(parent, child);
  return relative !== '' && relative !== '..' && !relative.startsWith('..' + path.sep)
    && !path.isAbsolute(relative);
}

function scan(opts) {
  let domains;
  try {
    domains = parseDomainList(process.env.DOCS_INTERNAL_DOMAINS);
  } catch {
    console.error('DOCS_INTERNAL_DOMAINS 格式不合法，公開文件不發布');
    return 1;
  }
  if (!domains.length) {
    console.error('DOCS_INTERNAL_DOMAINS 未設定，公開文件不發布');
    return 1;
  }
  for (const domain of domains) console.log('::add-mask::' + domain.replaceAll('%', '%25'));
  const src = checkedPath(opts.src);
  const dist = checkedPath(opts.dist);
  const list = checkedPath(opts.allowlist, { optional: true, file: true });
  requireValid(src !== dist && !inside(dist, src) && inside(src, list) && !inside(dist, list));
  const allow = parseAllowlist(fs.existsSync(list) ? fs.readFileSync(list, 'utf8') : '');
  const exclude = [path.relative(src, list)];
  if (inside(src, dist)) exclude.push(path.relative(src, dist));
  const findings = [
    ...scanTree(src, { domains, allow }, { exclude }),
    ...scanTree(dist, { domains, allow }, { source: false }),
  ];
  if (!findings.length) return 0;
  console.error(formatFindings(findings));
  return 1;
}

function outputFile(dir, name) {
  return checkedPath(path.join(dir, name), { optional: true, file: true });
}

function json(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

function validateTree(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    requireValid(entry.name.toLowerCase() !== '.git');
    if (entry.isDirectory()) validateTree(path.join(dir, entry.name));
    else requireValid(entry.isFile());
  }
}

function publish(opts, internal) {
  const { tag, project: id, name, 'repository-id': repositoryId } = opts;
  const root = checkedPath(internal ? opts.root : opts.site);
  const staging = checkedPath(internal ? opts.staging : opts.dist);
  const site = internal ? checkedPath(path.join(root, id), { optional: true }) : root;
  if (internal) {
    // Restrict rename sources to the workflow's private staging directory.
    requireValid(inside(root, site) && inside(path.join(root, '.tmp'), staging));
  } else {
    requireValid(root !== staging && !inside(root, staging) && !inside(staging, root));
  }
  validateTree(staging);
  const trashRoot = path.join(root, '.trash');
  const trash = checkedPath(internal ? path.join(trashRoot, id) : trashRoot, { optional: true });
  const target = checkedPath(path.join(site, tag), { optional: true });

  // Resolve destinations and render all metadata before moving a live version.
  const versionsFile = outputFile(site, 'versions.json');
  const versions = updateVersions(readJson(versionsFile, null), tag);
  const writes = new Map([[versionsFile, json(versions)]]);
  if (versions.latest !== null) {
    const latest = path.join(site, 'latest');
    writes.set(outputFile(latest, 'index.html'), renderLatestRedirect(versions.latest));
  }
  if (internal) {
    const projectsFile = outputFile(root, 'projects.json');
    const indexFile = outputFile(root, 'index.html');
    const current = readJson(projectsFile, null);
    const project = { id, name, repositoryId };
    const reserve = checkOwner(current, { ...project, directoryExists: fs.existsSync(site) });
    const projects = updateProjects(current, { ...project, versions });
    writes.set(projectsFile, json(projects));
    writes.set(indexFile, renderIndex(projects));
    if (reserve) writeFileAtomic(projectsFile, json(reserveProject(current, project)));
  } else {
    writes.set(outputFile(site, '.nojekyll'), '');
  }
  fs.mkdirSync(site, { recursive: true });
  if (internal) fs.mkdirSync(trashRoot, { recursive: true });
  replaceVersionDir(staging, target, trash);
  for (const [file, content] of writes) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeFileAtomic(file, content);
  }
  if (!internal) fs.rmSync(trash, { recursive: true, force: true });
}

async function pagesBuild({ repo, 'site-sha': siteSha }) {
  const { GH_TOKEN: token, GITHUB_API_URL: apiUrl } = process.env;
  if (!token?.trim() || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)
    || repo.split('/').some(part => part === '.' || part === '..') || !/^[a-f0-9]{40}$/i.test(siteSha)) {
    console.error('pages-build 需要有效的 --repo、--site-sha 和 GH_TOKEN');
    return 2;
  }
  const build = await requestPagesBuild({ repo, token, siteSha: siteSha.toLowerCase(), apiUrl });
  if (build.result === 'pages-disabled') {
    console.log('::warning::GitHub Pages 尚未啟用：請依 elf-cicd-docs 啟用（Deploy from a branch、gh-pages、/），再以 workflow_dispatch 重跑這個 tag');
  } else {
    console.log('Pages 建置完成：' + build.buildUrl);
  }
  return 0;
}

async function main([command, ...args]) {
  const opts = optionsFor(command, args);
  if (!opts || ('repository-id' in opts && !/^[1-9][0-9]*$/.test(opts['repository-id']))) {
    console.error('子命令或參數錯誤');
    return 2;
  }
  if (command === 'pages-build') return pagesBuild(opts);
  if (command === 'leak-scan') return scan(opts);
  if (command === 'claim-project') {
    claimProject(checkedPath(opts.root), opts.project, opts['repository-id']);
    return 0;
  }
  if (command === 'remove-project') {
    const root = checkedPath(opts.root);
    outputFile(root, 'index.html');
    removeProject(root, opts.project);
    return 0;
  }
  const version = parseVersion(opts.tag);
  requireValid(version);
  if (command !== 'publish-pages') {
    const errors = validateInputs({
      project: opts.project, docsDir: opts['docs-dir'] ?? 'docs', name: opts.name,
    });
    if (errors.length) {
      console.error(errors.join('\n'));
      return 1;
    }
  }
  if (command === 'check') {
    console.log('version=' + version.tag);
    console.log('prerelease=' + (version.prerelease.length > 0));
  } else {
    publish(opts, command === 'publish-internal');
  }
  return 0;
}

main(process.argv.slice(2)).then(code => {
  process.exitCode = code;
}).catch(error => {
  // Node errors may include a secret-bearing filename or a fragment of malformed JSON.
  if (error instanceof PagesError || error instanceof PublishError) console.error('::error::' + error.message.replaceAll('%', '%25'));
  else console.error('文件處理失敗，請檢查版號、路徑與索引檔');
  process.exitCode = 1;
});
