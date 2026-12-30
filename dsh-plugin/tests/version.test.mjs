import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const plugin = '.claude-plugin/plugin.json'
const marketplace = '.claude-plugin/marketplace.json'
const pkg = 'dsh-plugin/package.json'
const lock = 'dsh-plugin/package-lock.json'
const check = 'dsh-plugin/scripts/verify-version-sync.mjs'
const bump = 'scripts/bump-version.mjs'
const manifests = [plugin, marketplace, pkg, lock]

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'skills-version-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const file of [check, bump]) {
    cpSync(new URL('../../' + file, import.meta.url), join(root, file))
  }
  mkdirSync(join(root, '.claude-plugin'))
  const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'))
  const write = (file, data) => writeFileSync(join(root, file), JSON.stringify(data))
  const run = (...args) => {
    const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' })
    assert.ifError(result.error)
    return result
  }
  const snapshot = () => manifests.map(file => readFileSync(join(root, file), 'utf8'))
  write(plugin, { name: 'mattpocock-skills', version: '1.3.9' })
  write(marketplace, { plugins: [read(plugin)] })
  write(pkg, { name: 'example', version: '1.3.9', description: '1.3.9' })
  write(lock, {
    version: '1.3.9',
    packages: {
      '': { version: '1.3.9' },
      'node_modules/example': { version: '1.3.9' }
    }
  })
  return { read, write, run, snapshot }
}

for (const file of [plugin, marketplace, pkg]) {
  test(`a stale ${file} blocks both the release check and the bump`, t => {
    const { read, write, run, snapshot } = fixture(t)
    const data = read(file)
    const entry = file === marketplace ? data.plugins[0] : data
    entry.version = '1.3.8'
    write(file, data)
    const before = snapshot()
    assert.equal(run(check).status, 1)
    assert.equal(run(bump, 'patch').status, 1)
    assert.deepEqual(snapshot(), before)
  })
}

test('dry-run reports the proposed version without writing to any file', t => {
  const { run, snapshot } = fixture(t)
  const before = snapshot()
  const result = run(bump, 'patch', '--dry-run')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /1\.3\.9 → 1\.3\.10/)
  assert.deepEqual(snapshot(), before)
})

test('missing, invalid, extra and non-increasing targets leave all files unchanged', t => {
  const { run, snapshot } = fixture(t)
  const before = snapshot()
  for (const args of [[], ['patch', 'minor'], ['1.03.10'], ['1.3.9'], ['1.2.10'], ['patch', '--typo']]) {
    assert.equal(run(bump, ...args).status, 1, args.join(' '))
    assert.deepEqual(snapshot(), before)
  }
})

test('a mismatch in the last manifest stops the bump before any writes', t => {
  const { read, write, run, snapshot } = fixture(t)
  const data = read(lock)
  data.packages[''].version = '1.3.8'
  write(lock, data)
  const before = snapshot()
  const result = run(bump, 'patch')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /package-lock\.json/)
  assert.deepEqual(snapshot(), before)
})

for (const [target, expected] of [
  ['patch', '1.3.10'], ['minor', '1.4.0'], ['major', '2.0.0'], ['1.10.0', '1.10.0']
]) {
  test(`bump ${target} synchronizes all release versions without changing dependencies`, t => {
    const { read, run } = fixture(t)
    const result = run(bump, target)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(read(plugin).version, expected)
    assert.equal(read(marketplace).plugins[0].version, expected)
    assert.equal(read(pkg).version, expected)
    assert.equal(read(lock).version, expected)
    assert.equal(read(lock).packages[''].version, expected)
    assert.equal(read(lock).packages['node_modules/example'].version, '1.3.9')
    assert.equal(read(pkg).description, '1.3.9')
    assert.equal(run(check).status, 0)
  })
}
