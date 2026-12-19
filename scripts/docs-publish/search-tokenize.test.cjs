'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const vitepress = path.join(__dirname, '../../cicd/elf-cicd-docs/templates/docs/.vitepress');
const load = () => import(path.join(vitepress, 'search-tokenize.mts'));

test('tokenizeIndexesHanPairsAndLastChar', async () => {
  const { tokenize } = await load();
  assert.deepEqual(tokenize('請先設定環境變數。', 'text'),
    ['請先', '先設', '設定', '定環', '環境', '境變', '變數', '數']);
});

test('tokenizeQueryAddsNoTrailingChar', async () => {
  const { tokenize } = await load();
  assert.deepEqual(tokenize('環境變數'), ['環境', '境變', '變數']);
  assert.deepEqual(tokenize('穩定版'), ['穩定', '定版']);
  assert.deepEqual(tokenize('版'), ['版']);
});

test('tokenizeKeepsNonHanTerms', async () => {
  const { tokenize } = await load();
  assert.deepEqual(tokenize('vitepress build'), ['vitepress', 'build']);
  assert.deepEqual(tokenize('用pnpm 12安裝', 'text'), ['用', 'pnpm', '12', '安裝', '裝']);
  assert.deepEqual(tokenize(''), []);
});

test('tokenizeSurvivesSerialization', async () => {
  const { tokenize } = await load();
  const restored = new Function('return ' + tokenize.toString())();
  assert.deepEqual(restored('穩定版'), tokenize('穩定版'));
});

test('templateConfigUsesTokenizer', () => {
  const config = fs.readFileSync(path.join(vitepress, 'config.mts'), 'utf8');
  assert.match(config, /import\s*\{\s*tokenize\s*\}\s*from\s*'\.\/search-tokenize\.mts'/);
  assert.match(config, /miniSearch:\s*\{\s*options:\s*\{\s*tokenize\s*\}\s*\}/);
});
