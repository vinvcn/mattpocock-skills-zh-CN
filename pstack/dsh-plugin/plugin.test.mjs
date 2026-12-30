import { test } from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { parse } from 'yaml'
import { apply, createProvider, inject, name } from './index.js'
import { commandMapper } from './commands.mjs'

const root = import.meta.dirname
const read = path => readFile(join(root, path), 'utf8')
const header = text => parse(text.split('---')[1])

test('Cordis 挂载的命令、描述和权限与主技能一一对应', async () => {
  const patch = parse(await read('cordis.patch.yml'))
  const pkg = JSON.parse(await read('package.json'))
  assert.deepEqual(patch[0].insert, [{ id: name, name: pkg.name }])
  assert.deepEqual(inject, ['skills'])
  let provider
  apply({ skills: { registerProvider: create => { provider = create() } } })
  const rows = await provider.list()
  const dirs = (await readdir(join(root, '../skills'), { withFileTypes: true }))
    .filter(item => item.isDirectory()).map(item => item.name).sort()
  assert.equal(dirs.length, 60)
  assert.deepEqual(rows.map(row => row.name), dirs.map(dir => 'zh-pstack-' + dir))
  for (const [i, row] of rows.entries()) {
    const original = header(await read('../skills/' + dirs[i] + '/SKILL.md'))
    assert.equal(row.rank, 600)
    assert.equal(row.provider, name)
    assert.equal(row.source, 'bundled')
    assert.equal(row.invocation.userInvocable, true)
    assert.equal(row.invocation.modelInvocable, original['disable-model-invocation'] !== true)
    assert.equal(row.name, header(await readFile(row.path, 'utf8')).name)
    assert.equal(row.description, commandMapper(dirs)(original.description))
    const skill = await provider.get(row)
    assert.equal(skill.name, row.name)
    assert.equal(skill.resourceBase.path, row.locator)
    assert.match(skill.content, /docs\/harness\/dsh\.md/)
    assert.ok(!skill.content.startsWith('---'))
    await access(join(row.locator, '../../docs/harness/dsh.md'))
  }
  assert.equal(await provider.get({ name: 'zh-tdd' }), undefined)
})

test('改写独立命令，保留路径、URL、扩展名、外部命令和已有前缀', () => {
  const map = commandMapper(['why', 'ketchup', 'ketchup-video'])
  const input = '运行 /why。再试“/ketchup-video”或 /ketchup.'
  const expected = '运行 /zh-pstack-why。再试“/zh-pstack-ketchup-video”或 /zh-pstack-ketchup.'
  assert.equal(map(input), expected)
  assert.equal(map(expected), expected)
  const paths = 'https://x/why ../why/SKILL.md /why/foo /why.md /why-other /deslop /loop'
  assert.equal(map(paths), paths)
})

test('路由、角色、指南、决策日志和运行脚本随包分发', async () => {
  const provider = createProvider()
  const rows = await provider.list()
  const skill = await provider.get(rows.find(row => row.name === 'zh-pstack-poteto-mode'))
  assert.match(skill.content, /\/zh-pstack-setup-pstack/)
  assert.match(skill.content, /\/deslop/)
  for (const path of [
    'playbooks/feature.md', 'scripts/watch-pr/watch-pr', 'worker.md',
    '../show-me-your-work/scripts/log.sh', '../statechart/scripts/statechart',
    '../../agents/poteto-agent.md', '../../agents/comment-sicko.md', '../../docs/guide/README.md',
  ]) await access(join(skill.resourceBase.path, path))
})

test('打包后的文档与技能能找到各自的相对链接目标', async () => {
  for (const item of await readdir(join(root, 'dist'), { recursive: true })) {
    if (!item.endsWith('.md')) continue
    const file = join('dist', item)
    const content = (await read(file)).replace(/```[\s\S]*?```/g, '')
    for (const [, href] of content.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|#)/.test(href)) continue
      await access(join(root, dirname(file), href.split('#')[0]))
    }
  }
})
