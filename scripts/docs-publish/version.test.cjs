'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseVersion, compareVersions, isPrerelease, validateInputs } = require('./version.cjs');

test('parseVersionAcceptsReleaseAndPrerelease', () => {
  assert.deepEqual(parseVersion('v1.2.0'), {
    tag: 'v1.2.0', major: 1, minor: 2, patch: 0, prerelease: [],
  });
  assert.deepEqual(parseVersion('v0.1.0-rc.1').prerelease, ['rc', '1']);
  assert.equal(isPrerelease('v0.1.0-rc.1'), true);
  assert.equal(isPrerelease('v10.0.0'), false);
  assert.equal(parseVersion('v10.0.0').major, 10);
  for (const tag of ['1.2.0', 'v1.2', 'v01.2.0', 'v1.2.0+build', 'v1.2.0-',
    'refs/tags/v1.2.0', 'V1.2.0', ['v1.2.0']]) {
    assert.equal(parseVersion(tag), null);
  }
});

test('compareVersionsFollowsSemver', () => {
  const tags = ['v0.1.1', 'v0.2.0', 'v0.3.0-rc.1', 'v0.3.0-rc.2', 'v0.3.0-rc.10', 'v0.3.0',
    'v1.0.0-2', 'v1.0.0-alpha', 'v1.0.0-alpha.1', 'v1.0.0-beta',
    'v1.0.0-rc.9007199254740992', 'v1.0.0-rc.9007199254740993',
    'v9007199254740992.0.0', 'v9007199254740993.0.0'];
  for (const [i, a] of tags.entries()) {
    for (const [j, b] of tags.entries()) assert.equal(compareVersions(a, b), Math.sign(i - j));
  }
  assert.throws(() => compareVersions('bad', tags[0]), TypeError);
  assert.throws(() => compareVersions(tags[0], 'bad'), TypeError);
});

test('validateInputsRejectsTraversal', () => {
  const valid = { project: 'docs-publish-test', docsDir: 'docs', name: '文件' };
  assert.deepEqual(validateInputs(valid), []);
  assert.deepEqual(validateInputs({ ...valid, docsDir: 'A/.docs_1', name: 'a'.repeat(100) }), []);
  for (const [key, values] of Object.entries({
    project: ['../x', 'Docs', 'a_b', '', 'a--b'],
    docsDir: ['/docs', 'docs/../x', './docs', 'docs dir', 'docs//x', '..'],
    name: ['', ' ', 'a\nb', 'a\rb', 'a'.repeat(101)],
  })) {
    for (const value of [...values, undefined]) {
      assert.ok(validateInputs({ ...valid, [key]: value }).length > 0);
    }
  }
});
