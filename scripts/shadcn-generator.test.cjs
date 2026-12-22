const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { join } = require('node:path')
const { tmpdir } = require('node:os')
const { spawnSync } = require('node:child_process')
const { createHash } = require('node:crypto')

const source = join(__dirname, '../frontend/vue/shadcn-vue/scripts/generate-components.ts')
const raw = 'https://raw.githubusercontent.com/unovue/shadcn-vue/dev/apps/v4/content/docs/components/'
const markdown = '---\ntitle: Alert\ndescription: A|B\\C\ncomponent: true\nlinks:\n  doc: https://example.org\n---\n# 測試\n'

function fixture(t) {
  const root = fs.mkdtempSync(join(tmpdir(), 'generator-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  for (const dir of ['scripts', 'references', 'components', 'outside'])
    fs.mkdirSync(join(root, dir))
  const script = join(root, 'scripts/generate.mts')
  fs.copyFileSync(source, script)
  const index = join(root, 'references/components.md')
  const detail = join(root, 'components/alert-dialog.md')
  fs.writeFileSync(index, 'old')
  function run(names, body = markdown, status = 200) {
    const sha = createHash('sha1').update('blob ' + Buffer.byteLength(markdown) + '\0' + markdown).digest('hex')
    const files = names.map(name => ({ name, type: 'file', sha, download_url: raw + name }))
    const mock = join(root, 'mock.cjs')
    fs.writeFileSync(mock, `
      const files = ${JSON.stringify(files)}
      global.fetch = async (url, options) => {
        if (options?.redirect && options.redirect !== 'error') throw Error('unexpected redirect policy')
        if (url.startsWith('https://api.github.com/')) return Response.json(files)
        if (!files.some(f => f.download_url === url)) throw Error('unexpected URL')
        return new Response(${JSON.stringify(body)}, { status: ${status} })
      }
    `)
    const result = spawnSync(process.execPath, ['--require', mock, script], {
      cwd: root, encoding: 'utf8', env: { GITHUB_TOKEN: '' },
    })
    assert.equal(result.signal, null)
    return result.status
  }
  return { root, index, detail, run }
}

test('preserves generated Markdown bytes and replaces stale output', t => {
  const { run, index, detail } = fixture(t)
  assert.equal(run(['alert-dialog.md']), 0)
  assert.equal(fs.readFileSync(index, 'utf8'), [
    '# Shadcn Vue Components', '', '> Total components: 1', '',
    '| Component | Description | File |', '|-----------|-------------|------|',
    '| **Alert** | A\\|B\\\\C `component` [doc](https://example.org) | `components/alert-dialog.md` |', '',
  ].join('\n'))
  assert.equal(fs.readFileSync(detail, 'utf8'),
    '# Alert\n\n**Description:** A|B\\C\n\n**Links:** [Documentation](https://example.org)\n\n---\n\n# 測試\n')
})

for (const [label, names, body, status] of [
  ['empty list', []],
  ['invalid filename', ['alert-dialog.md', 'bad name.md']],
  ['outside component folder', ['../outside/other.md']],
  ['wrong revision', ['alert-dialog.md'], 'changed'],
  ['download failure', ['alert-dialog.md'], '', 503],
]) {
  test(label, t => {
    const { root, run, index, detail } = fixture(t)
    assert.equal(run(names, body, status), 1)
    assert.equal(fs.readFileSync(index, 'utf8'), 'old')
    assert.equal(fs.existsSync(detail), false)
    assert.deepEqual(fs.readdirSync(join(root, 'outside')), [])
  })
}

for (const dir of ['components', 'references']) {
  test('rejects linked directory ' + dir, t => {
    const { root, run } = fixture(t)
    fs.renameSync(join(root, dir), join(root, 'saved'))
    fs.symlinkSync(join(root, 'outside'), join(root, dir), 'junction')
    assert.equal(run(['alert-dialog.md']), 1)
    assert.deepEqual(fs.readdirSync(join(root, 'outside')), [])
  })
}

test('does not modify linked files', t => {
  const { root, run, index, detail } = fixture(t)
  const other = join(root, 'outside/other.md')
  fs.linkSync(index, other)
  fs.symlinkSync(other, detail)
  assert.equal(run(['alert-dialog.md']), 0)
  assert.equal(fs.readFileSync(other, 'utf8'), 'old')
  assert.ok(fs.lstatSync(detail).isFile())
})

test('reports write failure and removes staged output', t => {
  const { root, run, index, detail } = fixture(t)
  fs.unlinkSync(index)
  fs.mkdirSync(index)
  assert.equal(run(['alert-dialog.md']), 1)
  assert.deepEqual(fs.readdirSync(join(root, 'references')), ['components.md'])
  assert.equal(fs.existsSync(detail), false)
})
